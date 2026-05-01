import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Inbox,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  MessageSquare,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import {
  useConsultationRequests,
  type ConsultationRequest,
  type ConsultationRequestStatus,
} from "@/hooks/useConsultationRequests";

const statusBadge: Record<ConsultationRequestStatus, { label: string; className: string }> = {
  pending: { label: "Bekliyor", className: "bg-amber-500/15 text-amber-700 dark:text-amber-400" },
  accepted: { label: "Kabul edildi", className: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" },
  declined: { label: "Reddedildi", className: "bg-rose-500/15 text-rose-700 dark:text-rose-400" },
  expired: { label: "Süresi doldu", className: "bg-muted text-muted-foreground" },
  withdrawn: { label: "Geri çekildi", className: "bg-muted text-muted-foreground" },
};

const RequestCard = ({
  req,
  onRespond,
}: {
  req: ConsultationRequest;
  onRespond: (id: string, decision: "accepted" | "declined", note?: string) => Promise<void>;
}) => {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<null | "accepted" | "declined">(null);
  const { toast } = useToast();

  const act = async (decision: "accepted" | "declined") => {
    setBusy(decision);
    try {
      await onRespond(req.id, decision, note);
      toast({
        title: decision === "accepted" ? "Talep kabul edildi" : "Talep reddedildi",
        description:
          decision === "accepted"
            ? "Müvekkile bildirim gönderildi. Randevu adımına geçebilirsiniz."
            : "Reddetme aylık kotanıza eklendi.",
      });
    } catch (e: any) {
      toast({ title: "İşlem başarısız", description: String(e?.message ?? e), variant: "destructive" });
    } finally {
      setBusy(null);
    }
  };

  const badge = statusBadge[req.status];

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{req.case?.title ?? "Vaka"}</CardTitle>
          <Badge className={badge.className} variant="secondary">
            {badge.label}
          </Badge>
        </div>
        <div className="text-xs text-muted-foreground flex items-center gap-2">
          <Clock className="w-3 h-3" />
          {formatDistanceToNow(new Date(req.created_at), { addSuffix: true, locale: tr })}
          {req.case?.specialization && (
            <>
              <span>•</span>
              <span>{req.case.specialization}</span>
            </>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {req.client?.name && (
          <div className="text-sm">
            <span className="text-muted-foreground">Müvekkil: </span>
            <span className="font-medium">{req.client.name}</span>
          </div>
        )}
        {req.case?.description && (
          <p className="text-sm text-muted-foreground line-clamp-4 whitespace-pre-wrap">
            {req.case.description}
          </p>
        )}
        {req.client_message && (
          <div className="rounded-md bg-muted/40 p-2 text-xs flex gap-2">
            <MessageSquare className="w-3 h-3 mt-0.5 shrink-0" />
            <span>{req.client_message}</span>
          </div>
        )}

        {req.status === "pending" && (
          <>
            <Textarea
              placeholder="Yanıt notu (opsiyonel)…"
              rows={2}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <div className="flex flex-wrap gap-2 justify-end">
              <Button
                variant="outline"
                size="sm"
                disabled={!!busy}
                onClick={() => act("declined")}
                className="gap-1"
              >
                <XCircle className="w-4 h-4" />
                {busy === "declined" ? "Reddediliyor…" : "Reddet"}
              </Button>
              <Button
                size="sm"
                disabled={!!busy}
                onClick={() => act("accepted")}
                className="gap-1"
              >
                <CheckCircle2 className="w-4 h-4" />
                {busy === "accepted" ? "Kabul ediliyor…" : "Kabul Et"}
              </Button>
            </div>
            <p className="text-[10px] text-muted-foreground text-right">
              Yanıt vermezseniz talep 72 saat sonra otomatik olarak süresi dolar.
            </p>
          </>
        )}

        {req.lawyer_response && (
          <div className="text-xs text-muted-foreground italic">
            Yanıtınız: "{req.lawyer_response}"
          </div>
        )}
      </CardContent>
    </Card>
  );
};

const LawyerIncomingRequests = () => {
  const [tab, setTab] = useState<"pending" | "history">("pending");
  const { items, loading, respond } = useConsultationRequests({ side: "lawyer" });

  const pending = items.filter((r) => r.status === "pending");
  const history = items.filter((r) => r.status !== "pending");

  return (
    <div className="container mx-auto px-4 pt-6 pb-24 lg:pb-12">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="text-center">
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center justify-center gap-2">
            <Inbox className="w-6 h-6 text-primary" />
            Gelen Strateji Görüşmesi Talepleri
          </h1>
          <p className="text-muted-foreground text-sm mt-2">
            Müvekkillerin doğrudan size gönderdiği görüşme talepleri. Her talebi yalnızca
            <strong> Kabul Et </strong> veya <strong> Reddet </strong> şeklinde yanıtlayabilirsiniz.
          </p>
        </header>

        <Alert>
          <ShieldCheck className="h-4 w-4" />
          <AlertDescription className="text-xs">
            Bu sistemde "iş havuzu" yoktur ve avukat hiçbir vakaya başvuramaz. Müvekkil sizi
            rehberden seçer; siz yalnızca gelen talebi <em>Kabul/Ret</em> edersiniz (TBB Reklam
            Yasağı Yönetmeliği — 09.08.2024 ile uyumludur).
          </AlertDescription>
        </Alert>

        <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
          <TabsList>
            <TabsTrigger value="pending">Bekleyen ({pending.length})</TabsTrigger>
            <TabsTrigger value="history">Geçmiş ({history.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="mt-4 space-y-3">
            {loading ? (
              <ListSkeleton count={3} />
            ) : pending.length === 0 ? (
              <EmptyState
                icon={Inbox}
                title="Bekleyen talep yok"
                description="Yeni bir Strateji Görüşmesi Talebi ulaştığında burada görünecek."
              />
            ) : (
              pending.map((r) => <RequestCard key={r.id} req={r} onRespond={respond} />)
            )}
          </TabsContent>

          <TabsContent value="history" className="mt-4 space-y-3">
            {loading ? (
              <ListSkeleton count={3} />
            ) : history.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="Geçmiş kayıt yok"
                description="Yanıtladığınız ya da süresi dolmuş talepler burada görünür."
              />
            ) : (
              history.map((r) => <RequestCard key={r.id} req={r} onRespond={respond} />)
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default LawyerIncomingRequests;
