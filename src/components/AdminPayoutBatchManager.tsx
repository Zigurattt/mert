import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Wallet, Play, CheckCircle2, RefreshCw, Send } from "lucide-react";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";

interface PayoutBatch {
  id: string;
  lawyer_id: string;
  week_start: string;
  week_end: string;
  net_payout_amount: number;
  gross_amount: number;
  platform_fee_total: number;
  item_count: number;
  status: string;
  iban: string | null;
  bank_name: string | null;
  transfer_reference: string | null;
  lawyer_name?: string;
}

const AdminPayoutBatchManager = () => {
  const { toast } = useToast();
  const [batches, setBatches] = useState<PayoutBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [building, setBuilding] = useState(false);
  const [selected, setSelected] = useState<PayoutBatch | null>(null);
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("lawyer_payout_batches")
        .select("*, lawyers(name)")
        .order("status", { ascending: true })
        .order("week_start", { ascending: false })
        .limit(50);
      if (!error && data) {
        setBatches(
          data.map((b: any) => ({ ...b, lawyer_name: b.lawyers?.name })),
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const buildBatches = async () => {
    setBuilding(true);
    try {
      const { data, error } = await supabase.functions.invoke("build-weekly-payouts", {
        body: {},
      });
      if (error) throw error;
      toast({
        title: "Haftalık batch'ler oluşturuldu",
        description: `${data?.batches_created ?? 0} avukat, toplam ${Number(
          data?.total_net_payout ?? 0,
        ).toLocaleString("tr-TR")} ₺`,
      });
      await load();
    } catch (err: any) {
      toast({
        title: "Batch oluşturma hatası",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setBuilding(false);
    }
  };

  const markTransferred = async () => {
    if (!selected || !reference.trim()) return;
    setSubmitting(true);
    try {
      const { data, error } = await supabase.rpc("mark_payout_transferred", {
        p_batch_id: selected.id,
        p_transfer_reference: reference.trim(),
        p_receipt_path: null,
        p_notes: notes.trim() || null,
      });
      if (error) throw error;
      if (!data) {
        toast({
          title: "İşlem yapılamadı",
          description: "Bu batch zaten transfer edilmiş veya iptal edilmiş olabilir.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Transfer kaydedildi",
          description: `Av. ${selected.lawyer_name} bilgilendirildi.`,
        });
        setSelected(null);
        setReference("");
        setNotes("");
        await load();
      }
    } catch (err: any) {
      toast({
        title: "Hata",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const queued = batches.filter((b) => b.status === "queued" || b.status === "approved");
  const queuedTotal = queued.reduce((s, b) => s + Number(b.net_payout_amount || 0), 0);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="w-5 h-5" /> Hakediş Batch Yönetimi
              </CardTitle>
              <CardDescription>
                Haftalık avukat hakedişlerini topla ve toplu havaleyi işaretle.
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={load}>
                <RefreshCw className="w-4 h-4 mr-2" /> Yenile
              </Button>
              <Button size="sm" onClick={buildBatches} disabled={building}>
                <Play className="w-4 h-4 mr-2" />
                {building ? "Hesaplanıyor..." : "Bu Haftayı Topla"}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <div className="rounded-lg border p-3 bg-amber-500/5">
              <p className="text-xs text-muted-foreground">Sırada Bekleyen</p>
              <p className="text-2xl font-bold text-amber-600">{queued.length}</p>
            </div>
            <div className="rounded-lg border p-3 bg-primary/5">
              <p className="text-xs text-muted-foreground">Bekleyen Toplam</p>
              <p className="text-2xl font-bold text-primary">
                {queuedTotal.toLocaleString("tr-TR")} ₺
              </p>
            </div>
            <div className="rounded-lg border p-3 bg-muted">
              <p className="text-xs text-muted-foreground">Toplam Batch</p>
              <p className="text-2xl font-bold">{batches.length}</p>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : batches.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Henüz batch yok. "Bu Haftayı Topla" ile başlayın.
            </div>
          ) : (
            <div className="space-y-2">
              {batches.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between gap-3 p-3 border rounded-lg hover:bg-muted/30"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm truncate">
                      Av. {b.lawyer_name ?? "—"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(parseISO(b.week_start), "d MMM", { locale: tr })} –{" "}
                      {format(parseISO(b.week_end), "d MMM yyyy", { locale: tr })} ·{" "}
                      {b.item_count} işlem
                    </p>
                    {b.iban && (
                      <p className="text-xs font-mono text-muted-foreground mt-0.5">
                        {b.iban} {b.bank_name && `· ${b.bank_name}`}
                      </p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-primary">
                      {Number(b.net_payout_amount).toLocaleString("tr-TR")} ₺
                    </p>
                    <Badge
                      className={`text-xs mt-1 text-white ${
                        b.status === "transferred"
                          ? "bg-green-600"
                          : b.status === "queued"
                          ? "bg-amber-500"
                          : "bg-blue-500"
                      }`}
                    >
                      {b.status === "transferred"
                        ? "Transfer Edildi"
                        : b.status === "queued"
                        ? "Sırada"
                        : b.status === "approved"
                        ? "Onaylandı"
                        : b.status}
                    </Badge>
                  </div>
                  {(b.status === "queued" || b.status === "approved") && (
                    <Button size="sm" onClick={() => setSelected(b)}>
                      <Send className="w-3 h-3 mr-1" /> Transfer
                    </Button>
                  )}
                  {b.status === "transferred" && (
                    <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Transfer Onayla</DialogTitle>
            <DialogDescription>
              Av. {selected?.lawyer_name} için{" "}
              <strong>
                {Number(selected?.net_payout_amount ?? 0).toLocaleString("tr-TR")} ₺
              </strong>{" "}
              transferini kayıtlara işle.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {selected?.iban && (
              <div className="rounded-md bg-muted p-3 text-sm">
                <p className="text-xs text-muted-foreground">Hedef IBAN</p>
                <p className="font-mono">{selected.iban}</p>
                {selected.bank_name && (
                  <p className="text-xs text-muted-foreground mt-1">{selected.bank_name}</p>
                )}
              </div>
            )}
            <div>
              <Label htmlFor="ref">Banka Referans Numarası *</Label>
              <Input
                id="ref"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Örn: TR2024-EFT-987654"
              />
            </div>
            <div>
              <Label htmlFor="notes">Not (opsiyonel)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ek açıklama..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelected(null)}>
              İptal
            </Button>
            <Button onClick={markTransferred} disabled={!reference.trim() || submitting}>
              {submitting ? "Kaydediliyor..." : "Transferi Onayla"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminPayoutBatchManager;
