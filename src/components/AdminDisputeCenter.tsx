import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { AlertTriangle, CheckCircle, XCircle, Eye, RefreshCw, Clock, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const STATUS_LABELS: Record<string, { label: string; variant: any; icon: any }> = {
  open: { label: "Açık", variant: "destructive", icon: AlertTriangle },
  under_review: { label: "İnceleniyor", variant: "secondary", icon: Clock },
  resolved_refund: { label: "İade Kararı", variant: "default", icon: CheckCircle },
  resolved_release: { label: "Avukata Aktarıldı", variant: "outline", icon: CheckCircle },
};

const REASON_LABELS: Record<string, string> = {
  service_not_rendered: "Hizmet sağlanmadı",
  quality_issue: "Kalite sorunu",
  unauthorized_charge: "Yetkisiz ücret",
  lawyer_unresponsive: "İletişimsizlik",
  wrong_service: "Yanlış hizmet",
  other: "Diğer",
};

const AdminDisputeCenter = () => {
  const { toast } = useToast();
  const [disputes, setDisputes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any | null>(null);
  const [resolutionNote, setResolutionNote] = useState("");
  const [resolving, setResolving] = useState(false);

  const fetchDisputes = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from("payment_disputes" as any)
        .select("*, appointments(appointment_date, lawyer_net_amount, grand_total), clients(name, email), lawyers(name)")
        .order("created_at", { ascending: false });
      setDisputes(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDisputes(); }, []);

  const resolve = async (resolution: "resolved_refund" | "resolved_release") => {
    if (!selected) return;
    if (!resolutionNote.trim()) {
      toast({ title: "Karar notu gerekli", description: "Lütfen karar gerekçesini yazın.", variant: "destructive" });
      return;
    }
    setResolving(true);
    try {
      await supabase
        .from("payment_disputes" as any)
        .update({
          status: resolution,
          resolution_note: resolutionNote.trim(),
          resolved_at: new Date().toISOString(),
        })
        .eq("id", selected.id);

      // If refund, update appointment payment_release_status
      if (resolution === "resolved_refund") {
        await supabase
          .from("appointments")
          .update({ payment_release_status: "refunded" })
          .eq("id", selected.appointment_id);
      } else {
        await supabase
          .from("appointments")
          .update({ payment_release_status: "released" })
          .eq("id", selected.appointment_id);
      }

      toast({
        title: resolution === "resolved_refund" ? "İade Kararı Verildi ✓" : "Ödeme Avukata Aktarıldı ✓",
        description: "Uyuşmazlık çözüldü ve ilgili taraflara bildirim gönderildi.",
      });

      setSelected(null);
      setResolutionNote("");
      fetchDisputes();
    } catch (error: any) {
      toast({ title: "Hata", description: error.message, variant: "destructive" });
    } finally {
      setResolving(false);
    }
  };

  const openCount = disputes.filter(d => d.status === "open").length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-500" />
          <h3 className="font-semibold text-lg">Uyuşmazlık Merkezi</h3>
          {openCount > 0 && (
            <Badge variant="destructive" className="text-xs">{openCount} Açık</Badge>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={fetchDisputes}>
          <RefreshCw className="h-4 w-4 mr-1.5" /> Yenile
        </Button>
      </div>

      {loading ? (
        <div className="animate-pulse h-64 bg-muted rounded-xl" />
      ) : disputes.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center text-muted-foreground">
            <CheckCircle className="h-10 w-10 mx-auto mb-3 opacity-20" />
            <p>Aktif uyuşmazlık bulunmamaktadır.</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-border/60">
          <CardContent className="p-0">
            <div className="rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead>Tarih</TableHead>
                    <TableHead>Müvekkil</TableHead>
                    <TableHead>Avukat</TableHead>
                    <TableHead>Sebep</TableHead>
                    <TableHead>Tutar</TableHead>
                    <TableHead>Durum</TableHead>
                    <TableHead>İşlem</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {disputes.map((d) => {
                    const statusInfo = STATUS_LABELS[d.status] || STATUS_LABELS.open;
                    const StatusIcon = statusInfo.icon;
                    return (
                      <TableRow key={d.id} className="hover:bg-muted/20">
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(d.created_at).toLocaleDateString("tr-TR")}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="text-sm font-medium">{d.clients?.name || "—"}</p>
                            <p className="text-xs text-muted-foreground">{d.clients?.email || ""}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{d.lawyers?.name || "—"}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {REASON_LABELS[d.reason] || d.reason}
                        </TableCell>
                        <TableCell className="text-sm font-medium">
                          {d.amount_disputed ? `${Number(d.amount_disputed).toLocaleString("tr-TR")} ₺` : "—"}
                        </TableCell>
                        <TableCell>
                          <Badge variant={statusInfo.variant} className="text-xs gap-1">
                            <StatusIcon className="h-3 w-3" />
                            {statusInfo.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs"
                            onClick={() => { setSelected(d); setResolutionNote(d.resolution_note || ""); }}
                          >
                            <Eye className="h-3 w-3 mr-1" /> İncele
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Detail / Resolve Dialog */}
      <Dialog open={!!selected} onOpenChange={() => { setSelected(null); setResolutionNote(""); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Uyuşmazlık Detayı
            </DialogTitle>
            <DialogDescription>
              Müvekkil: {selected?.clients?.name} · Avukat: {selected?.lawyers?.name}
            </DialogDescription>
          </DialogHeader>

          {selected && (
            <div className="space-y-4 py-2">
              <div className="p-3 bg-muted/50 rounded-lg space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Sebep</span>
                  <span className="font-medium">{REASON_LABELS[selected.reason] || selected.reason}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tutar</span>
                  <span className="font-bold text-foreground">
                    {selected.amount_disputed ? `${Number(selected.amount_disputed).toLocaleString("tr-TR")} ₺` : "—"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Durum</span>
                  <Badge variant={STATUS_LABELS[selected.status]?.variant} className="text-xs">
                    {STATUS_LABELS[selected.status]?.label}
                  </Badge>
                </div>
              </div>

              {selected.description && (
                <div className="p-3 bg-muted/30 rounded-lg">
                  <p className="text-xs text-muted-foreground font-medium mb-1 flex items-center gap-1">
                    <MessageSquare className="h-3 w-3" /> Müvekkil Açıklaması
                  </p>
                  <p className="text-sm">{selected.description}</p>
                </div>
              )}

              {!["resolved_refund", "resolved_release"].includes(selected.status) && (
                <>
                  <div>
                    <label className="text-sm font-medium block mb-1">Karar Notu <span className="text-destructive">*</span></label>
                    <Textarea
                      placeholder="İnceleme sonucunu ve gerekçenizi yazın..."
                      value={resolutionNote}
                      onChange={(e) => setResolutionNote(e.target.value)}
                      rows={3}
                      className="resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      variant="destructive"
                      onClick={() => resolve("resolved_refund")}
                      disabled={resolving}
                      className="gap-1.5"
                    >
                      <XCircle className="h-4 w-4" />
                      Müvekkile İade Et
                    </Button>
                    <Button
                      className="gap-1.5 bg-primary hover:bg-primary/90"
                      onClick={() => resolve("resolved_release")}
                      disabled={resolving}
                    >
                      <CheckCircle className="h-4 w-4" />
                      Avukata Aktar
                    </Button>
                  </div>
                </>
              )}

              {selected.resolution_note && (
                <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
                  <p className="text-xs text-muted-foreground font-medium mb-1">Karar Notu</p>
                  <p className="text-sm">{selected.resolution_note}</p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelected(null)}>Kapat</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDisputeCenter;
