import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Send, Briefcase, Clock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PairingCodeCard } from "./PairingCodeCard";
import { validateCodeShape } from "@/lib/pairing/codeFormat";
import { interpretPairingMessage } from "@/lib/pairing/feedback";

interface ClientPairingPanelProps {
  onPairingCreated?: () => void;
}

interface PairedLawyer {
  pairing_id: string;
  lawyer_id: string;
  paired_at: string;
  lawyer: { name: string | null; specialization: string | null } | null;
}

export function ClientPairingPanel({ onPairingCreated }: ClientPairingPanelProps) {
  const [meta, setMeta] = useState<{ has: boolean; prefix: string | null }>({
    has: false,
    prefix: null,
  });
  const [redeemInput, setRedeemInput] = useState("");
  const [redeeming, setRedeeming] = useState(false);
  const [pairings, setPairings] = useState<PairedLawyer[]>([]);
  const [retryAt, setRetryAt] = useState<number | null>(null);
  const [retrySecsLeft, setRetrySecsLeft] = useState(0);

  useEffect(() => {
    void loadMeta();
    void loadPairings();
  }, []);

  // Realtime: refresh paired list when a pairing is created/touched.
  useEffect(() => {
    const ch = supabase
      .channel("client-pairings-feed")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "lawyer_client_pairings" },
        () => void loadPairings(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, []);

  // Retry countdown
  useEffect(() => {
    if (!retryAt) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((retryAt - Date.now()) / 1000));
      setRetrySecsLeft(left);
      if (left <= 0) setRetryAt(null);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [retryAt]);

  const loadMeta = async () => {
    const { data, error } = await supabase.rpc("get_my_pairing_code_meta");
    if (!error && data) {
      const row = Array.isArray(data) ? data[0] : data;
      setMeta({ has: !!row?.has_code, prefix: row?.code_prefix ?? null });
    }
  };

  const loadPairings = async () => {
    const { data, error } = await supabase
      .from("lawyer_client_pairings")
      .select(
        "id, lawyer_id, paired_at, lawyers ( name, specialization )",
      )
      .eq("status", "active")
      .order("paired_at", { ascending: false });

    if (!error && data) {
      setPairings(
        data.map((row: any) => ({
          pairing_id: row.id,
          lawyer_id: row.lawyer_id,
          paired_at: row.paired_at,
          lawyer: row.lawyers,
        })),
      );
    }
  };

  const handleRedeem = async () => {
    if (retryAt && retryAt > Date.now()) return;

    if (!validateCodeShape(redeemInput)) {
      toast.error("Geçersiz kod biçimi.", {
        description: "Kod AVK-XXXX-XXXX-XXXX biçiminde olmalı.",
      });
      return;
    }
    setRedeeming(true);
    try {
      const { data, error } = await supabase.functions.invoke(
        "redeem-pairing-code",
        { body: { code: redeemInput } },
      );
      if (error) throw error;

      const fb = interpretPairingMessage(data?.message, !!data?.success);

      if (data?.success) {
        toast.success(fb.title, { description: fb.description });
        setRedeemInput("");
        await loadPairings();
        onPairingCreated?.();
      } else {
        toast.error(fb.title, {
          description: fb.description,
          duration: fb.variant === "rate_limit" ? 8000 : 5000,
        });
        if (fb.retryAfterSeconds) {
          setRetryAt(Date.now() + fb.retryAfterSeconds * 1000);
        }
      }
    } catch (e: any) {
      const fb = interpretPairingMessage(e?.message, false);
      toast.error(fb.title, { description: fb.description });
    } finally {
      setRedeeming(false);
    }
  };

  const blocked = !!retryAt && retrySecsLeft > 0;
  const fmtCountdown = (s: number) =>
    `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <PairingCodeCard
        role="client"
        initialPrefix={meta.prefix}
        hasCode={meta.has}
        onGenerated={(prefix) => setMeta({ has: true, prefix })}
      />

      <Card className="border-foreground/10">
        <CardContent className="space-y-4 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-foreground/5 text-foreground">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg leading-tight text-foreground">
                Avukat kodu ile bağlan
              </h3>
              <p className="text-xs text-muted-foreground">
                Avukatınızın <code className="font-mono">AVK-…</code> kodunu
                girin, dosyalarınız tek panelde toplansın.
              </p>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="client-redeem-code" className="text-xs">
              Avukat eşleşme kodu
            </Label>
            <div className="flex gap-2">
              <Input
                id="client-redeem-code"
                placeholder="AVK-XXXX-XXXX-XXXX"
                value={redeemInput}
                onChange={(e) => setRedeemInput(e.target.value)}
                className="font-mono uppercase tracking-wider"
                maxLength={19}
                disabled={blocked}
              />
              <Button
                onClick={handleRedeem}
                disabled={redeeming || !redeemInput || blocked}
                className="bg-bordo text-bordo-foreground hover:bg-bordo/90"
              >
                {redeeming ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
            {blocked && (
              <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-700 dark:text-amber-400">
                <Clock className="h-3.5 w-3.5" />
                <span>
                  Çok fazla deneme. <strong>{fmtCountdown(retrySecsLeft)}</strong> sonra tekrar deneyebilirsiniz.
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {pairings.length > 0 && (
        <Card className="border-foreground/10 lg:col-span-2">
          <CardContent className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-serif text-lg leading-tight text-foreground">
                Eşleştiğiniz avukatlar
              </h3>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-green-500/30 bg-green-500/10 px-2.5 py-1 text-[11px] font-medium text-green-700 dark:text-green-400">
                <CheckCircle2 className="h-3 w-3" />
                {pairings.length} aktif
              </span>
            </div>
            <ul className="mt-3 divide-y divide-foreground/5">
              {pairings.map((p) => (
                <li
                  key={p.pairing_id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="font-medium text-foreground">
                      {p.lawyer?.name ?? "Avukat"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {p.lawyer?.specialization ?? "—"} · Eşleşme:{" "}
                      {new Date(p.paired_at).toLocaleDateString("tr-TR")}
                    </p>
                  </div>
                  <span className="rounded-full border border-bordo/20 bg-bordo/5 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-bordo">
                    Aktif
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
