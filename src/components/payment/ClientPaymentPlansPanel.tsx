import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  STATUS_LABEL,
  STATUS_TONE,
  type PaymentPlanProposal,
  type ProposalStatus,
} from "@/components/payment/paymentPlanProposalTypes";
import {
  FileText,
  Send,
  Trash2,
  Pencil,
  CheckCircle2,
  XCircle,
  Clock,
  Wallet,
  RotateCcw,
} from "lucide-react";
import ClientPaymentPlanDraft from "@/components/payment/ClientPaymentPlanDraft";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";

const STATUS_ICON: Record<ProposalStatus, JSX.Element> = {
  draft: <Pencil className="h-3.5 w-3.5" />,
  proposed: <Clock className="h-3.5 w-3.5" />,
  accepted: <CheckCircle2 className="h-3.5 w-3.5" />,
  rejected: <XCircle className="h-3.5 w-3.5" />,
  withdrawn: <RotateCcw className="h-3.5 w-3.5" />,
};

const ClientPaymentPlansPanel = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<PaymentPlanProposal[]>([]);
  const [editing, setEditing] = useState<PaymentPlanProposal | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data: client } = await supabase
      .from("clients")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (!client) {
      setItems([]);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from("payment_plan_proposals" as never)
      .select("*")
      .eq("client_id", client.id)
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

  // Realtime subscription for status changes
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel("client-plan-proposals")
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

  const handleSend = async (id: string) => {
    const { error } = await supabase
      .from("payment_plan_proposals" as never)
      .update({ status: "proposed", proposed_at: new Date().toISOString() } as never)
      .eq("id", id);
    if (error) {
      toast({ title: "Gönderilemedi", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Avukata gönderildi", description: "Öneriniz inceleme için iletildi." });
      load();
    }
  };

  const handleWithdraw = async (id: string) => {
    const { error } = await supabase
      .from("payment_plan_proposals" as never)
      .update({ status: "withdrawn" } as never)
      .eq("id", id);
    if (error) {
      toast({ title: "İşlem başarısız", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Öneri geri çekildi" });
      load();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from("payment_plan_proposals" as never)
      .delete()
      .eq("id", id);
    if (error) {
      toast({ title: "Silinemedi", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Taslak silindi" });
      load();
    }
  };

  const fmt = (n: number) => n.toLocaleString("tr-TR");
  const counts = items.reduce<Record<ProposalStatus, number>>(
    (acc, p) => ({ ...acc, [p.status]: (acc[p.status] ?? 0) + 1 }),
    { draft: 0, proposed: 0, accepted: 0, rejected: 0, withdrawn: 0 }
  );

  return (
    <div className="space-y-4">
      {/* Status summary panel */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {(Object.keys(STATUS_LABEL) as ProposalStatus[]).map((s) => (
          <Card key={s} className="border-border/60">
            <CardContent className="p-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {STATUS_ICON[s]} {STATUS_LABEL[s]}
              </div>
              <div className="text-2xl font-bold tabular-nums mt-1">{counts[s] ?? 0}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Wallet className="h-10 w-10" />}
          title="Henüz ödeme planı yok"
          description="Bir başvuru üzerinden 'Ödeme planı taslağı' seçeneğiyle ilk planınızı oluşturabilirsiniz."
        />
      ) : (
        <div className="space-y-3">
          {items.map((p) => (
            <Card key={p.id} className="border-border/60 animate-fade-in">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <CardTitle className="text-base flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      {p.case_title || "Plan tasarısı"}
                    </CardTitle>
                    <CardDescription>
                      Son güncelleme:{" "}
                      {formatDistanceToNow(new Date(p.updated_at), { addSuffix: true, locale: tr })}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className={`gap-1 ${STATUS_TONE[p.status]}`}>
                    {STATUS_ICON[p.status]} {STATUS_LABEL[p.status]}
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

                {p.status === "rejected" && p.lawyer_response_note && (
                  <div className="rounded-md border border-destructive/30 bg-destructive/5 p-2 text-xs">
                    <div className="font-semibold text-destructive">Avukat notu</div>
                    <div className="text-muted-foreground mt-0.5">{p.lawyer_response_note}</div>
                  </div>
                )}
                {p.status === "accepted" && (
                  <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 p-2 text-xs text-emerald-700 dark:text-emerald-400">
                    Avukatınız bu planı onayladı. Detaylar için ilgili randevu sayfasına geçebilirsiniz.
                  </div>
                )}
                {p.status === "proposed" && (
                  <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-2 text-xs text-amber-700 dark:text-amber-400">
                    Avukatınız öneriyi inceliyor. Yanıt geldiğinde bildirim alacaksınız.
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  {p.status === "draft" && (
                    <>
                      <Button size="sm" onClick={() => setEditing(p)} className="gap-2">
                        <Pencil className="h-3.5 w-3.5" /> Düzenle
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => handleSend(p.id)} className="gap-2">
                        <Send className="h-3.5 w-3.5" /> Avukata Gönder
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="ghost" className="gap-2 text-destructive">
                            <Trash2 className="h-3.5 w-3.5" /> Sil
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Taslağı sil?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Bu işlem geri alınamaz.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>İptal</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(p.id)}>Sil</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </>
                  )}
                  {p.status === "proposed" && (
                    <Button size="sm" variant="ghost" onClick={() => handleWithdraw(p.id)} className="gap-2">
                      <RotateCcw className="h-3.5 w-3.5" /> Geri Çek
                    </Button>
                  )}
                  {(p.status === "rejected" || p.status === "withdrawn") && (
                    <Button size="sm" variant="secondary" onClick={() => setEditing(p)} className="gap-2">
                      <Pencil className="h-3.5 w-3.5" /> Düzenle ve Yeniden Gönder
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {editing && (
        <ClientPaymentPlanDraft
          isOpen={!!editing}
          onClose={() => {
            setEditing(null);
            load();
          }}
          existingProposalId={editing.id}
          estimatedFee={editing.total_amount}
          caseTitle={editing.case_title || ""}
          applicationId={editing.application_id ?? undefined}
          caseListingId={editing.case_listing_id ?? undefined}
          lawyerId={editing.lawyer_id ?? undefined}
          onSaved={() => load()}
          onProposalSent={() => load()}
        />
      )}
    </div>
  );
};

export default ClientPaymentPlansPanel;
