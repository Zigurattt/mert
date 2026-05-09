// Yargı MCP Durum Paneli — canlılık + son sorgular + ortalama gecikme.
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Activity, RefreshCw, CheckCircle2, XCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface StatusData {
  probe: { live: boolean; latencyMs: number; error?: string };
  user_metrics: {
    last20: Array<{ tool: string; status: string; latency_ms: number; error_message?: string | null; created_at: string }>;
    avg_ms_1m: number | null;
    avg_ms_24h: number | null;
    p95_ms_24h: number | null;
    count_24h: number;
    errors_24h: number;
  };
}

export const MCPStatusCard = () => {
  const [data, setData] = useState<StatusData | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("yargi-mcp-status", { method: "GET" });
      if (!error && data) setData(data as StatusData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(); const t = setInterval(refresh, 60_000); return () => clearInterval(t); }, []);

  const live = data?.probe.live;
  const dotClass = live === undefined ? "bg-muted" : live ? "bg-emerald-500" : "bg-destructive";
  const label = live === undefined ? "Sorgulanıyor…" : live ? "Çevrimiçi" : "Çevrimdışı";

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <span className="flex items-center gap-2">
            <Activity className="w-5 h-5" /> Yargı MCP Durumu
          </span>
          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={refresh} disabled={loading}>
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </CardTitle>
        <CardDescription>
          <span className="inline-flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${dotClass}`} />
            {label} {data?.probe.latencyMs ? `• ${data.probe.latencyMs} ms` : ""}
          </span>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-lg bg-secondary/40 p-2">
            <div className="text-muted-foreground">Ort (24s)</div>
            <div className="font-semibold">{data?.user_metrics.avg_ms_24h ?? "—"} ms</div>
          </div>
          <div className="rounded-lg bg-secondary/40 p-2">
            <div className="text-muted-foreground">P95 (24s)</div>
            <div className="font-semibold">{data?.user_metrics.p95_ms_24h ?? "—"} ms</div>
          </div>
          <div className="rounded-lg bg-secondary/40 p-2">
            <div className="text-muted-foreground">Hata</div>
            <div className="font-semibold">{data?.user_metrics.errors_24h ?? 0}/{data?.user_metrics.count_24h ?? 0}</div>
          </div>
        </div>

        <div>
          <div className="text-xs font-medium mb-1.5">Son sorgular</div>
          <div className="space-y-1 max-h-44 overflow-auto">
            {(data?.user_metrics.last20 ?? []).slice(0, 8).map((q, i) => (
              <div key={i} className="flex items-center justify-between text-[11px] gap-2">
                <span className="flex items-center gap-1 truncate">
                  {q.status === "ok"
                    ? <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                    : <XCircle className="w-3 h-3 text-destructive shrink-0" />}
                  <span className="truncate" title={q.tool}>{q.tool}</span>
                </span>
                <Badge variant="outline" className="text-[10px] tabular-nums">{q.latency_ms} ms</Badge>
              </div>
            ))}
            {(!data || data.user_metrics.last20.length === 0) && (
              <div className="text-[11px] text-muted-foreground italic">Henüz sorgu yok.</div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MCPStatusCard;
