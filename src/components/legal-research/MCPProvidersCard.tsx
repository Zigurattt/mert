// Hibrit Sağlayıcı Durum Paneli — yargi-mcp + Veni v2/v1 fallback zinciri.
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Activity, RefreshCw, CheckCircle2, XCircle, Zap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface ProviderProbe {
  name: string;
  ok: boolean;
  count: number;
  latency_ms: number;
  error?: string;
}

export const MCPProvidersCard = () => {
  const [attempts, setAttempts] = useState<ProviderProbe[] | null>(null);
  const [winner, setWinner] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const probe = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("precedent-hybrid-search", {
        body: { phrase: "tazminat", pageNumber: 1 },
      });
      if (!error && data) {
        const d = data as any;
        setAttempts(d.attempts ?? []);
        setWinner(d.provider ?? null);
      } else if (error) {
        const ctx: any = (error as any).context;
        const body = ctx?.body ? (typeof ctx.body === "string" ? JSON.parse(ctx.body) : ctx.body) : null;
        if (body?.attempts) setAttempts(body.attempts);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { probe(); const t = setInterval(probe, 90_000); return () => clearInterval(t); }, []);

  const labels: Record<string, string> = {
    "yargi-mcp": "Yargı MCP (Bedesten)",
    "veni-v2": "Veni AI MCP v2",
    "veni-v1": "Veni AI MCP v1",
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <span className="flex items-center gap-2">
            <Activity className="w-5 h-5" /> Emsal Karar Sağlayıcıları
          </span>
          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={probe} disabled={loading}>
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </CardTitle>
        <CardDescription>
          Hibrit fallback zinciri — biri çökerse diğeri devreye girer.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {(attempts ?? []).map((p) => {
          const isWinner = p.name === winner;
          return (
            <div key={p.name}
              className={`flex items-center justify-between rounded-lg border p-2 text-xs ${
                isWinner ? "border-emerald-500/50 bg-emerald-500/5" : "border-border bg-secondary/30"
              }`}>
              <div className="flex items-center gap-2 min-w-0">
                {p.ok
                  ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  : <XCircle className="w-4 h-4 text-destructive shrink-0" />}
                <span className="font-medium truncate">{labels[p.name] ?? p.name}</span>
                {isWinner && <Zap className="w-3 h-3 text-emerald-500" />}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {p.ok && <Badge variant="outline" className="text-[10px]">{p.count} sonuç</Badge>}
                <Badge variant="secondary" className="text-[10px] tabular-nums">{p.latency_ms} ms</Badge>
              </div>
            </div>
          );
        })}
        {(!attempts || attempts.length === 0) && (
          <div className="text-[11px] text-muted-foreground italic">Probe bekleniyor…</div>
        )}
        <p className="text-[10px] text-muted-foreground pt-1">
          Veni AI sağlayıcıları opsiyoneldir; ilgili secret tanımlıysa zincire eklenir.
        </p>
      </CardContent>
    </Card>
  );
};

export default MCPProvidersCard;
