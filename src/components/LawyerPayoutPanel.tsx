import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Wallet, Calendar, CheckCircle2, Clock, RefreshCw, ArrowUpRight } from "lucide-react";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";

interface PayoutBatch {
  id: string;
  week_start: string;
  week_end: string;
  gross_amount: number;
  platform_fee_total: number;
  bank_fee_total: number;
  net_payout_amount: number;
  item_count: number;
  status: string;
  iban: string | null;
  bank_name: string | null;
  transfer_reference: string | null;
  transferred_at: string | null;
  created_at: string;
}

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  queued: { label: "Sırada", className: "bg-amber-500" },
  approved: { label: "Onaylandı", className: "bg-blue-500" },
  transferred: { label: "Transfer Edildi", className: "bg-green-600" },
  failed: { label: "Başarısız", className: "bg-red-500" },
  cancelled: { label: "İptal", className: "bg-muted" },
};

const LawyerPayoutPanel = () => {
  const { user } = useAuth();
  const [batches, setBatches] = useState<PayoutBatch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) load();
  }, [user]);

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("lawyer_payout_batches")
        .select("*")
        .order("week_start", { ascending: false })
        .limit(20);
      if (!error && data) setBatches(data as PayoutBatch[]);
    } finally {
      setLoading(false);
    }
  };

  const queued = batches.filter((b) => b.status === "queued" || b.status === "approved");
  const queuedTotal = queued.reduce((s, b) => s + Number(b.net_payout_amount || 0), 0);
  const transferredTotal = batches
    .filter((b) => b.status === "transferred")
    .reduce((s, b) => s + Number(b.net_payout_amount || 0), 0);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 flex justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-amber-500/10 to-amber-500/5 border-amber-500/30">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Clock className="w-4 h-4" /> Bekleyen Hakediş
              </CardTitle>
              <Button variant="ghost" size="icon" onClick={load}>
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-amber-600">
              {queuedTotal.toLocaleString("tr-TR")} ₺
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {queued.length} batch · Cuma günü transfer
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Toplam Transfer Edilen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-600">
              {transferredTotal.toLocaleString("tr-TR")} ₺
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Geçmiş tüm haftalık transferler
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Info */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-4 flex items-start gap-3">
          <Wallet className="w-5 h-5 text-primary mt-0.5" />
          <div className="text-sm">
            <p className="font-medium">Haftalık Otomatik Hakediş</p>
            <p className="text-muted-foreground text-xs mt-1">
              48 saatlik itiraz süresi geçmiş tüm tamamlanmış işleriniz her Cuma toplanır
              ve IBAN'ınıza tek seferde havale edilir. Bu sistem TBB Reklam Yasağı
              kapsamında "Yazılım Lisans Bedeli" düşüldükten sonraki net hakedişinizi yansıtır.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Batch List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" /> Haftalık Hakediş Geçmişi
          </CardTitle>
          <CardDescription>Her satır bir haftalık toplu transfer kaydıdır.</CardDescription>
        </CardHeader>
        <CardContent>
          {batches.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Wallet className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Henüz hakediş kaydınız bulunmuyor.</p>
              <p className="text-xs mt-1">
                Tamamlanan işleriniz Cuma günleri otomatik olarak burada listelenecek.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {batches.map((b) => {
                const status = STATUS_LABELS[b.status] ?? STATUS_LABELS.queued;
                return (
                  <div
                    key={b.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <ArrowUpRight className="w-5 h-5 text-primary" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm">
                          {format(parseISO(b.week_start), "d MMM", { locale: tr })} –{" "}
                          {format(parseISO(b.week_end), "d MMM yyyy", { locale: tr })}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {b.item_count} işlem · Brüt {Number(b.gross_amount).toLocaleString("tr-TR")} ₺
                          {b.transfer_reference && (
                            <> · Ref: {b.transfer_reference}</>
                          )}
                        </p>
                        {b.transferred_at && (
                          <p className="text-xs text-green-600 mt-0.5">
                            Transfer: {format(parseISO(b.transferred_at), "d MMM yyyy HH:mm", { locale: tr })}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-primary">
                        {Number(b.net_payout_amount).toLocaleString("tr-TR")} ₺
                      </p>
                      <Badge className={`${status.className} text-white text-xs mt-1`}>
                        {status.label}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default LawyerPayoutPanel;
