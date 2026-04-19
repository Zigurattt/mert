// AdminEftMatchingPanel — manuel EFT eşleştirme widget'ı (mock webhook tetikleyici).
// Admin, müvekkilin ürettiği REF kodunu + tutarı girerek iyzico-eft-webhook'u çağırır
// ve domain satırını (taksit/dava ilanı/acil/ödeme isteği) 'paid' yapar.
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Banknote, Loader2, CheckCircle2, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface EftRequest {
  id: string;
  reference_code: string;
  user_id: string;
  target_type: string;
  target_id: string;
  amount: number;
  status: string;
  created_at: string;
  expires_at: string;
  paid_at: string | null;
}

const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  awaiting_transfer: "secondary",
  paid: "default",
  amount_mismatch: "destructive",
  expired: "outline",
};

const STATUS_LABEL: Record<string, string> = {
  awaiting_transfer: "Transfer Bekleniyor",
  paid: "Ödendi",
  amount_mismatch: "Tutar Uyuşmuyor",
  expired: "Süresi Doldu",
};

export default function AdminEftMatchingPanel() {
  const [requests, setRequests] = useState<EftRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [referenceCode, setReferenceCode] = useState("");
  const [amount, setAmount] = useState<string>("");
  const [matching, setMatching] = useState(false);

  const fetchRequests = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("eft_payment_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) {
      toast.error("EFT istekleri yüklenemedi: " + error.message);
    } else {
      setRequests((data ?? []) as EftRequest[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleMatch = async () => {
    if (!referenceCode.trim()) {
      toast.error("Referans kodu zorunludur.");
      return;
    }
    setMatching(true);
    try {
      const { data, error } = await supabase.functions.invoke("iyzico-eft-webhook", {
        body: {
          reference_code: referenceCode.trim().toUpperCase(),
          amount: amount ? Number(amount) : undefined,
          transfer_reference: `MOCK-${Date.now()}`,
          sender_name: "Manuel Admin Eşleştirme",
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast.success(data?.already_paid ? "Bu kod zaten eşlenmiş." : "EFT eşlendi ve 'paid' yapıldı.");
      setReferenceCode("");
      setAmount("");
      fetchRequests();
    } catch (err: any) {
      toast.error(err.message || "Eşleştirme başarısız.");
    } finally {
      setMatching(false);
    }
  };

  const handleQuickMatch = async (req: EftRequest) => {
    setReferenceCode(req.reference_code);
    setAmount(req.amount.toString());
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Banknote className="h-5 w-5" />
            EFT Manuel Eşleştirme (Mock)
          </CardTitle>
          <CardDescription>
            Müvekkilin ödeme yaptığını teyit edip referans kodu ile manuel olarak eşleştirin.
            Gerçek Iyzico EFT entegrasyonu devreye alındığında otomatik çalışır.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-[2fr_1fr_auto]">
            <div className="space-y-1">
              <Label htmlFor="ref-code">Referans Kodu</Label>
              <Input
                id="ref-code"
                placeholder="REFXXXXXXXXX"
                value={referenceCode}
                onChange={(e) => setReferenceCode(e.target.value.toUpperCase())}
                className="font-mono uppercase"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="amount">Tutar (₺) — Opsiyonel</Label>
              <Input
                id="amount"
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={handleMatch} disabled={matching} className="w-full md:w-auto">
                {matching ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
                Eşleştir
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Son EFT Talepleri</CardTitle>
            <CardDescription>En son 50 EFT talebi</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={fetchRequests} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
          ) : requests.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">Henüz EFT talebi yok.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kod</TableHead>
                    <TableHead>Tip</TableHead>
                    <TableHead>Tutar</TableHead>
                    <TableHead>Durum</TableHead>
                    <TableHead>Tarih</TableHead>
                    <TableHead className="text-right">Aksiyon</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono text-xs">{r.reference_code}</TableCell>
                      <TableCell className="text-xs">{r.target_type}</TableCell>
                      <TableCell>{Number(r.amount).toLocaleString("tr-TR")} ₺</TableCell>
                      <TableCell>
                        <Badge variant={STATUS_VARIANT[r.status] ?? "secondary"}>
                          {STATUS_LABEL[r.status] ?? r.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(r.created_at).toLocaleString("tr-TR")}
                      </TableCell>
                      <TableCell className="text-right">
                        {r.status === "awaiting_transfer" && (
                          <Button size="sm" variant="outline" onClick={() => handleQuickMatch(r)}>
                            Forma Doldur
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
