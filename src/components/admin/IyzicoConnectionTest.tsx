import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CreditCard, Loader2, CheckCircle2, XCircle, FlaskConical, Globe2, Copy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface TestResult {
  success: boolean;
  is_sandbox?: boolean;
  base_url?: string;
  message?: string;
  error?: string;
  api_key_prefix?: string;
  installment_count?: number;
  iyzico_status?: string;
  card_family?: string | null;
  card_association?: string | null;
}

const TEST_CARDS: { label: string; number: string; scenario: string; tone: "success" | "warning" | "destructive" }[] = [
  { label: "Akbank Visa — Başarılı 3DS", number: "5528 7900 0000 0008", scenario: "12/30 · CVV 123", tone: "success" },
  { label: "Garanti Visa — Başarılı 3DS", number: "4766 6200 0000 0001", scenario: "12/30 · CVV 123", tone: "success" },
  { label: "Yetersiz Bakiye", number: "4129 1111 1111 1111", scenario: "12/30 · CVV 123", tone: "warning" },
  { label: "Genel Hata (Reddedildi)", number: "4125 0000 0000 0004", scenario: "12/30 · CVV 123", tone: "destructive" },
];

const IyzicoConnectionTest = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);

  const runTest = async () => {
    setLoading(true);
    setResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("iyzico-test-connection");
      if (error) throw error;
      setResult(data as TestResult);
      if (data?.success) {
        toast({ title: "✅ Bağlantı Başarılı", description: data.message });
      } else {
        toast({
          title: "❌ Bağlantı Hatası",
          description: data?.error ?? "Bilinmeyen hata",
          variant: "destructive",
        });
      }
    } catch (err: any) {
      const msg = err.message ?? "Edge function çağrısı başarısız";
      setResult({ success: false, error: msg });
      toast({ title: "Hata", description: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const copyCard = (n: string) => {
    navigator.clipboard.writeText(n.replace(/\s/g, ""));
    toast({ title: "Kopyalandı", description: n });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-primary" />
          Iyzico Bağlantı Testi
        </CardTitle>
        <CardDescription>
          Iyzico API anahtarlarını ve sandbox/canlı modu doğrulayın. 3DS akışı için test kartları aşağıdadır.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={runTest} disabled={loading} className="w-full sm:w-auto">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Test ediliyor...
            </>
          ) : (
            <>
              <FlaskConical className="h-4 w-4 mr-2" />
              Bağlantıyı Test Et
            </>
          )}
        </Button>

        {result && (
          <Alert variant={result.success ? "default" : "destructive"}>
            {result.success ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <XCircle className="h-4 w-4" />
            )}
            <AlertTitle className="flex items-center gap-2">
              {result.success ? "Bağlantı Başarılı" : "Bağlantı Başarısız"}
              {result.is_sandbox !== undefined && (
                <Badge variant={result.is_sandbox ? "secondary" : "default"} className="text-xs">
                  {result.is_sandbox ? (
                    <><FlaskConical className="h-3 w-3 mr-1" /> Sandbox</>
                  ) : (
                    <><Globe2 className="h-3 w-3 mr-1" /> Canlı</>
                  )}
                </Badge>
              )}
            </AlertTitle>
            <AlertDescription className="space-y-1 mt-2 text-xs">
              {result.message && <p>{result.message}</p>}
              {result.error && <p className="font-medium">{result.error}</p>}
              {result.base_url && (
                <p className="font-mono opacity-70">Base URL: {result.base_url}</p>
              )}
              {result.api_key_prefix && (
                <p className="font-mono opacity-70">API Key: {result.api_key_prefix}</p>
              )}
              {result.card_association && (
                <p className="font-mono opacity-70">Card: {result.card_association}{result.card_family ? ` / ${result.card_family}` : ""}</p>
              )}
            </AlertDescription>
          </Alert>
        )}

        <div className="border-t pt-4">
          <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-primary" />
            Sandbox Test Kartları
          </h4>
          <div className="grid gap-2 sm:grid-cols-2">
            {TEST_CARDS.map((c) => (
              <button
                key={c.number}
                onClick={() => copyCard(c.number)}
                className="text-left p-3 rounded-lg border bg-muted/30 hover:bg-muted/60 transition group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">{c.label}</span>
                  <Copy className="h-3 w-3 opacity-40 group-hover:opacity-100" />
                </div>
                <p className="font-mono text-sm mt-1">{c.number}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{c.scenario}</p>
              </button>
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground mt-3">
            3DS SMS doğrulama kodu (sandbox): <span className="font-mono font-semibold">283126</span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default IyzicoConnectionTest;
