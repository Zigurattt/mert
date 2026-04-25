import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  STATUS_LABEL,
  STATUS_TONE,
  METHOD_LABEL,
  type PaymentPlanProposal,
  type PlanRow,
} from "@/components/payment/paymentPlanProposalTypes";
import { FileText, CheckCircle2, XCircle, Clock, Wallet, CreditCard, Inbox } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";

const LawyerPaymentPlanProposalsPanel = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<PaymentPlanProposal[]>([]);
  const [responding, setResponding] = useState<{ id: string; action: "accepted" | "rejected" } | null>(null);
  const [responseNote, setResponseNote] = useState("");

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data: lawyer } = await supabase
      .from("lawyers")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (!lawyer) {
      setItems([]);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from("payment_plan_proposals" as never)
      .select("*")
      .eq("lawyer_id", lawyer.id)
      .neq("status", "draft")
      .order("updated_at", { ascending: false });
    if (error) {
      toast({ title: "Yüklenemedi", description: error.message, variant: "destructive" });
    } else {
      setItems((data ?? []) as unknown as PaymentPlanProposal[]);
    }
    setLoading(false);
  }, [user, toast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel("lawyer-plan-proposals")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "payment_plan_proposals" },
        () => load()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, load]);

  const submitResponse = async () => {
    if (!responding) return;
    const { error } = await supabase
      .from("payment_plan_proposals" as never)
      .update({
        status: responding.action,
        lawyer_response_note: responseNote || null,
        responded_at: new Date().toISOString(),
      } as never)
      .eq("id", responding.id);
    if (error) {
      toast({ title: "İşlem başarısız", description: error.message, variant: "destructive" });
      return;
    }
    toast({
      title: responding.action === "accepted" ? "Plan onaylandı" : "Plan reddedildi",
      description: "Müvekkile bildirim gönderildi.",
    });
    setResponding(null);
    setResponseNote("");
    load();
  };

  const fmt = (n: number) => n.toLocaleString("tr-TR");
  const pendingCount = items.filter((i) => i.status === "proposed").length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Müvekkil Plan Önerileri
          </h3>
          <p className="text-xs text-muted-foreground">
            Müvekkillerin asıl dava ücreti için sunduğu ödeme planı taslakları.
          </p>
        </div>
        {pendingCount > 0 && (
          <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/30 gap-1">
            <Clock className="h-3 w-3" /> {pendingCount} bekleyen
          </Badge>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="Henüz öneri yok"
          description="Müvekkilleriniz plan önerileri gönderdiğinde burada görünecek."
        />
      ) : (
        <div className="space-y-3">
          {items.map((p) => (
            <Card key={p.id} className="border-border/60 animate-fade-in">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <CardTitle className="text-base">{p.case_title || "Plan önerisi"}</CardTitle>
                    <CardDescription>
                      {p.proposed_at &&
                        `Gönderildi: ${formatDistanceToNow(new Date(p.proposed_at), { addSuffix: true, locale: tr })}`}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className={STATUS_TONE[p.status]}>
                    {STATUS_LABEL[p.status]}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="rounded-md bg-muted/30 p-2">
                    <div className="text-muted-foreground">Toplam</div>
                    <div className="font-semibold tabular-nums">{fmt(p.total_amount)} ₺</div>
                  </div>
                  <div className="rounded-md bg-muted/30 p-2">
                    <div className="text-muted-foreground">Peşinat</div>
                    <div className="font-semibold tabular-nums">{fmt(p.down_payment)} ₺</div>
                  </div>
                  <div className="rounded-md bg-muted/30 p-2">
                    <div className="text-muted-foreground">Taksit</div>
                    <div className="font-semibold tabular-nums">{p.installments}</div>
                  </div>
                  <div className="rounded-md bg-muted/30 p-2">
                    <div className="text-muted-foreground">Yöntem</div>
                    <div className="font-semibold capitalize">{p.payment_method}</div>
                  </div>
                </div>

                {Array.isArray(p.plan_rows) && p.plan_rows.length > 0 && (
                  <div className="rounded-md border border-border overflow-hidden text-xs">
                    {(p.plan_rows as PlanRow[]).map((row, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between px-3 py-1.5 border-b border-border last:border-b-0"
                      >
                        <span className="text-muted-foreground">
                          {i + 1}. {row.note} · {row.dueDate}
                        </span>
                        <span className="flex items-center gap-2">
                          <Badge variant="outline" className="gap-1 text-[10px]">
                            {row.method === "credit" ? (
                              <CreditCard className="h-2.5 w-2.5" />
                            ) : (
                              <Wallet className="h-2.5 w-2.5" />
                            )}
                            {METHOD_LABEL[row.method]}
                          </Badge>
                          <span className="font-semibold tabular-nums">{fmt(row.amount)} ₺</span>
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {p.client_note && (
                  <div className="rounded-md border border-border bg-muted/30 p-2 text-xs">
                    <div className="font-semibold text-foreground">Müvekkil notu</div>
                    <div className="text-muted-foreground mt-0.5">{p.client_note}</div>
                  </div>
                )}

                {p.status === "proposed" && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button
                      size="sm"
                      onClick={() => setResponding({ id: p.id, action: "accepted" })}
                      className="gap-2"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Onayla
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setResponding({ id: p.id, action: "rejected" })}
                      className="gap-2"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reddet / Değişiklik İste
                    </Button>
                  </div>
                )}

                {p.lawyer_response_note && p.status !== "proposed" && (
                  <div className="rounded-md border border-border bg-muted/30 p-2 text-xs">
                    <div className="font-semibold text-foreground">Yanıt notunuz</div>
                    <div className="text-muted-foreground mt-0.5">{p.lawyer_response_note}</div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!responding} onOpenChange={(o) => !o && setResponding(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {responding?.action === "accepted" ? "Planı Onayla" : "Planı Reddet"}
            </DialogTitle>
            <DialogDescription>
              Müvekkile iletilecek kısa bir not ekleyebilirsiniz (opsiyonel).
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={responseNote}
            onChange={(e) => setResponseNote(e.target.value)}
            placeholder={
              responding?.action === "accepted"
                ? "Plan uygundur, ön görüşmemizde detaylandıralım..."
                : "Şu kısımda revizyon gerekiyor..."
            }
            rows={3}
            maxLength={500}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setResponding(null)}>
              İptal
            </Button>
            <Button
              onClick={submitResponse}
              variant={responding?.action === "rejected" ? "destructive" : "default"}
            >
              {responding?.action === "accepted" ? "Onayla" : "Reddet"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LawyerPaymentPlanProposalsPanel;
