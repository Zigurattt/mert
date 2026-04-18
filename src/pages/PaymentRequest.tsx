import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, CheckCircle2, AlertCircle, Loader2, Clock, Shield } from "lucide-react";
import { toast } from "sonner";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";

interface PaymentRequest {
  id: string;
  amount: number;
  description: string;
  status: string;
  expires_at: string;
  created_at: string;
  paid_at: string | null;
  lawyer_id: string;
}

const PaymentRequestPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [request, setRequest] = useState<PaymentRequest | null>(null);
  const [lawyerName, setLawyerName] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate(`/auth?redirect=/odeme-talebi/${id}`);
      return;
    }
    if (user && id) load();
  }, [user, id, authLoading]);

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("client_payment_requests")
        .select("*")
        .eq("id", id!)
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        setError("Ödeme talebi bulunamadı veya size ait değil.");
        return;
      }
      setRequest(data as PaymentRequest);

      const { data: lawyer } = await supabase
        .from("lawyers")
        .select("name")
        .eq("id", (data as any).lawyer_id)
        .maybeSingle();
      if (lawyer) setLawyerName(lawyer.name);
    } catch (e: any) {
      setError(e.message || "Yükleme hatası");
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async () => {
    if (!request) return;
    setPaying(true);
    try {
      const { data, error } = await supabase.functions.invoke("quick-payment-checkout", {
        body: { request_id: request.id },
      });
      if (error) throw error;

      if (data?.payment_page_url) {
        window.location.href = data.payment_page_url;
      } else if (data?.checkout_form_content) {
        const container = document.createElement("div");
        container.innerHTML = data.checkout_form_content;
        document.body.appendChild(container);
        container.querySelectorAll("script").forEach((s) => {
          const ns = document.createElement("script");
          ns.textContent = s.textContent;
          document.head.appendChild(ns);
        });
      } else {
        toast.error("Ödeme sayfası açılamadı");
      }
    } catch (e: any) {
      toast.error(e.message || "Ödeme başlatılamadı");
    } finally {
      setPaying(false);
    }
  };

  const expired = request && new Date(request.expires_at) < new Date();
  const statusBadge = (s: string) => {
    if (s === "paid")
      return (
        <Badge className="bg-green-500 text-white">
          <CheckCircle2 className="w-3 h-3 mr-1" /> Ödendi
        </Badge>
      );
    if (s === "cancelled")
      return <Badge variant="secondary">İptal Edildi</Badge>;
    if (s === "expired" || expired)
      return <Badge variant="destructive">Süresi Doldu</Badge>;
    return (
      <Badge className="bg-amber-500 text-white">
        <Clock className="w-3 h-3 mr-1" /> Ödeme Bekleniyor
      </Badge>
    );
  };

  return (
    <MeshGradientBackground>
      <Header />
      <main className="container mx-auto px-4 pt-24 pb-20 min-h-screen">
        <div className="max-w-xl mx-auto">
          <div className="text-center mb-6">
            <div className="inline-flex p-3 rounded-full bg-primary/10 mb-3">
              <CreditCard className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-2xl font-bold">Ödeme Talebi</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Avukatınızın gönderdiği güvenli ödeme bağlantısı
            </p>
          </div>

          {loading || authLoading ? (
            <Card>
              <CardContent className="p-10 flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </CardContent>
            </Card>
          ) : error ? (
            <Card>
              <CardContent className="p-8 text-center space-y-3">
                <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
                <p className="text-destructive font-medium">{error}</p>
                <Button asChild variant="outline">
                  <Link to="/musvekkil-finans">Finans Paneline Dön</Link>
                </Button>
              </CardContent>
            </Card>
          ) : request ? (
            <Card className="border-primary/20">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg">Ödeme Detayları</CardTitle>
                  {statusBadge(request.status)}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {lawyerName && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Avukat</span>
                    <span className="font-medium">{lawyerName}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Açıklama</span>
                  <span className="font-medium text-right max-w-[60%]">
                    {request.description}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Talep Tarihi</span>
                  <span className="font-medium">
                    {format(parseISO(request.created_at), "dd MMM yyyy HH:mm", { locale: tr })}
                  </span>
                </div>
                {!expired && request.status === "pending" && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Geçerlilik</span>
                    <span className="font-medium">
                      {format(parseISO(request.expires_at), "dd MMM yyyy", { locale: tr })}
                    </span>
                  </div>
                )}
                {request.paid_at && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Ödeme Tarihi</span>
                    <span className="font-medium text-green-600">
                      {format(parseISO(request.paid_at), "dd MMM yyyy HH:mm", { locale: tr })}
                    </span>
                  </div>
                )}

                <div className="border-t pt-4 flex justify-between items-baseline">
                  <span className="text-muted-foreground">Tutar</span>
                  <span className="text-3xl font-bold text-primary">
                    {Number(request.amount).toLocaleString("tr-TR")} ₺
                  </span>
                </div>

                {request.status === "pending" && !expired && (
                  <>
                    <Button
                      onClick={handlePay}
                      disabled={paying}
                      className="w-full h-12 text-base"
                      size="lg"
                    >
                      {paying ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Yönlendiriliyor...
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-4 h-4 mr-2" />
                          Şimdi Öde ({Number(request.amount).toLocaleString("tr-TR")} ₺)
                        </>
                      )}
                    </Button>
                    <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                      <Shield className="w-3 h-3" />
                      <span>iyzico SSL korumalı güvenli ödeme</span>
                    </div>
                  </>
                )}

                {(expired || request.status === "expired") && request.status !== "paid" && (
                  <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                    Bu ödeme talebinin süresi dolmuş. Avukatınızdan yeni bir bağlantı talep ediniz.
                  </div>
                )}
              </CardContent>
            </Card>
          ) : null}
        </div>
      </main>
      <Footer />
    </MeshGradientBackground>
  );
};

export default PaymentRequestPage;
