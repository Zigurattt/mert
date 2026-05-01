import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Send,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  ArrowRight,
  RotateCcw,
  Inbox,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import {
  useConsultationRequests,
  type ConsultationRequestStatus,
} from "@/hooks/useConsultationRequests";

const statusBadge: Record<ConsultationRequestStatus, { label: string; className: string; icon: typeof Clock }> = {
  pending: { label: "Yanıt bekleniyor", className: "bg-amber-500/15 text-amber-700 dark:text-amber-400", icon: Clock },
  accepted: { label: "Kabul edildi", className: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400", icon: CheckCircle2 },
  declined: { label: "Reddedildi", className: "bg-rose-500/15 text-rose-700 dark:text-rose-400", icon: XCircle },
  expired: { label: "Süresi doldu", className: "bg-muted text-muted-foreground", icon: Clock },
  withdrawn: { label: "Geri çekildi", className: "bg-muted text-muted-foreground", icon: XCircle },
};

const ClientMyRequests = () => {
  const navigate = useNavigate();
  const { items, loading } = useConsultationRequests({ side: "client" });

  return (
    <div className="container mx-auto px-4 pt-6 pb-24 lg:pb-12">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="text-center">
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center justify-center gap-2">
            <Send className="w-6 h-6 text-primary" />
            Strateji Görüşmesi Taleplerim
          </h1>
          <p className="text-muted-foreground text-sm mt-2 max-w-2xl mx-auto">
            Rehberden seçtiğiniz avukatlara gönderdiğiniz görüşme talepleri ve durumları.
          </p>
        </header>

        <Alert>
          <ShieldCheck className="h-4 w-4" />
          <AlertDescription className="text-xs">
            Vakanız hiçbir zaman bir "iş havuzunda" yer almaz. Avukatlar size teklif veremez,
            başvuramaz veya pazarlık yapamaz; yalnızca sizin gönderdiğiniz talebi
            <strong> Kabul ya da Reddedebilir</strong>.
          </AlertDescription>
        </Alert>

        {loading ? (
          <ListSkeleton count={3} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="Henüz talebiniz yok"
            description="Bir vaka kaydı oluşturup rehberden bir avukat seçerek başlayabilirsiniz."
            action={
              <Button onClick={() => navigate("/musvekkil-dava-talebi")} className="gap-2">
                Vaka Kaydı Oluştur <ArrowRight className="w-4 h-4" />
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {items.map((r) => {
              const b = statusBadge[r.status];
              const Icon = b.icon;
              return (
                <Card key={r.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-base">
                        {r.case?.title ?? "Vaka"}
                      </CardTitle>
                      <Badge className={b.className} variant="secondary">
                        <Icon className="w-3 h-3 mr-1 inline" />
                        {b.label}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Avukat: <span className="font-medium">{r.lawyer?.name ?? "—"}</span>
                      {r.lawyer?.location && <> • {r.lawyer.location}</>}
                      <> • {formatDistanceToNow(new Date(r.created_at), { addSuffix: true, locale: tr })}</>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {r.case?.specialization && (
                      <Badge variant="outline" className="text-[10px]">
                        {r.case.specialization}
                      </Badge>
                    )}
                    {r.lawyer_response && (
                      <div className="text-xs italic text-muted-foreground">
                        Avukat notu: "{r.lawyer_response}"
                      </div>
                    )}
                    {r.status === "accepted" && (
                      <div className="flex justify-end">
                        <Button
                          size="sm"
                          onClick={() => navigate("/musvekkil-randevular")}
                          className="gap-1"
                        >
                          Randevuya Geç <ArrowRight className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                    {(r.status === "declined" || r.status === "expired") && (
                      <div className="flex justify-end">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            navigate(`/musvekkil-avukat-sec/${r.case_listing_id}`)
                          }
                          className="gap-1"
                        >
                          <RotateCcw className="w-4 h-4" />
                          Başka Avukat Seç
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientMyRequests;
