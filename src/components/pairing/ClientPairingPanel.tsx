import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Send, Briefcase } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PairingCodeCard } from "./PairingCodeCard";
import { validateCodeShape } from "@/lib/pairing/codeFormat";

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

  useEffect(() => {
    void loadMeta();
    void loadPairings();
  }, []);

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
      if (data?.success) {
        toast.success(data.message ?? "Avukatınızla eşleştiniz.");
        setRedeemInput("");
        await loadPairings();
        onPairingCreated?.();
      } else {
        toast.error(data?.message ?? "Eşleşme başarısız.");
      }
    } catch (e: any) {
      toast.error(e?.message ?? "Sunucu hatası.");
    } finally {
      setRedeeming(false);
    }
  };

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
              />
              <Button
                onClick={handleRedeem}
                disabled={redeeming || !redeemInput}
                className="bg-bordo text-bordo-foreground hover:bg-bordo/90"
              >
                {redeeming ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {pairings.length > 0 && (
        <Card className="border-foreground/10 lg:col-span-2">
          <CardContent className="p-5 sm:p-6">
            <h3 className="font-serif text-lg leading-tight text-foreground">
              Eşleştiğiniz avukatlar
            </h3>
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
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
