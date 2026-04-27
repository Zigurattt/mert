import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import { Loader2, Send, Link2, Mail, UserPlus, Clock } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PairingCodeCard } from "./PairingCodeCard";
import { buildInvitationUrl, validateCodeShape } from "@/lib/pairing/codeFormat";
import { interpretPairingMessage } from "@/lib/pairing/feedback";

interface LawyerPairingPanelProps {
  /** Optional callback when a new pairing is created (so the dashboard can refresh client list) */
  onPairingCreated?: () => void;
}

export function LawyerPairingPanel({ onPairingCreated }: LawyerPairingPanelProps) {
  const [meta, setMeta] = useState<{ has: boolean; prefix: string | null }>({
    has: false,
    prefix: null,
  });
  const [loadingMeta, setLoadingMeta] = useState(true);

  const [redeemInput, setRedeemInput] = useState("");
  const [redeeming, setRedeeming] = useState(false);
  const [retryAt, setRetryAt] = useState<number | null>(null);
  const [retrySecsLeft, setRetrySecsLeft] = useState(0);

  const [invEmail, setInvEmail] = useState("");
  const [invLink, setInvLink] = useState<string | null>(null);
  const [invLoading, setInvLoading] = useState(false);

  useEffect(() => {
    void loadMeta();
  }, []);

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
    setLoadingMeta(true);
    const { data, error } = await supabase.rpc("get_my_pairing_code_meta");
    if (!error && data) {
      const row = Array.isArray(data) ? data[0] : data;
      setMeta({ has: !!row?.has_code, prefix: row?.code_prefix ?? null });
    }
    setLoadingMeta(false);
  };

  const handleRedeem = async () => {
    if (retryAt && retryAt > Date.now()) return;

    if (!validateCodeShape(redeemInput)) {
      toast.error("Geçersiz kod biçimi.", {
        description: "Kod MVK-XXXX-XXXX-XXXX biçiminde olmalı.",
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

  const handleCreateInvite = async () => {
    setInvLoading(true);
    try {
      const { data, error } = await supabase.rpc("create_pairing_invitation", {
        p_invited_email: invEmail || null,
      });
      if (error) throw error;
      const row = Array.isArray(data) ? data[0] : data;
      if (row?.success) {
        const url = buildInvitationUrl(row.token);
        setInvLink(url);
        toast.success("Davet bağlantısı oluşturuldu.");
      } else {
        toast.error(row?.message ?? "Davet oluşturulamadı.");
      }
    } catch (e: any) {
      toast.error(e?.message ?? "Sunucu hatası.");
    } finally {
      setInvLoading(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Lawyer's own code */}
      <PairingCodeCard
        role="lawyer"
        initialPrefix={meta.prefix}
        hasCode={meta.has}
        onGenerated={(prefix) => setMeta({ has: true, prefix })}
      />

      {/* Add existing client by their code */}
      <Card className="border-foreground/10">
        <CardContent className="space-y-4 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-foreground/5 text-foreground">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg leading-tight text-foreground">
                Müvekkil kodu ile ekle
              </h3>
              <p className="text-xs text-muted-foreground">
                Mevcut müvekkilinizin <code className="font-mono">MVK-…</code>{" "}
                kodunu girin.
              </p>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="lawyer-redeem-code" className="text-xs">
              Müvekkil eşleşme kodu
            </Label>
            <div className="flex gap-2">
              <Input
                id="lawyer-redeem-code"
                placeholder="MVK-XXXX-XXXX-XXXX"
                value={redeemInput}
                onChange={(e) => setRedeemInput(e.target.value)}
                className="font-mono uppercase tracking-wider"
                maxLength={19}
                disabled={!!retryAt && retrySecsLeft > 0}
              />
              <Button
                onClick={handleRedeem}
                disabled={redeeming || !redeemInput || (!!retryAt && retrySecsLeft > 0)}
                className="bg-bordo text-bordo-foreground hover:bg-bordo/90"
              >
                {redeeming ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
            {!!retryAt && retrySecsLeft > 0 && (
              <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-700 dark:text-amber-400">
                <Clock className="h-3.5 w-3.5" />
                <span>
                  Çok fazla deneme. <strong>
                    {Math.floor(retrySecsLeft / 60)}:{(retrySecsLeft % 60).toString().padStart(2, "0")}
                  </strong> sonra tekrar deneyebilirsiniz.
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Invitation link */}
      <Card className="border-foreground/10 lg:col-span-2">
        <CardContent className="space-y-4 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-foreground/5 text-foreground">
              <Link2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg leading-tight text-foreground">
                Davet bağlantısı oluştur
              </h3>
              <p className="text-xs text-muted-foreground">
                Müvekkiliniz bu linkle kayıt olduğunda otomatik eşleşirsiniz.
                30 gün geçerli.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <div className="space-y-2">
              <Label htmlFor="invite-email" className="text-xs">
                Müvekkil e-posta (opsiyonel)
              </Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="invite-email"
                  type="email"
                  placeholder="ornek@eposta.com"
                  value={invEmail}
                  onChange={(e) => setInvEmail(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <Button
              onClick={handleCreateInvite}
              disabled={invLoading}
              variant="outline"
            >
              {invLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Link2 className="mr-2 h-4 w-4" />
              )}
              Bağlantı oluştur
            </Button>
          </div>

          {invLink && (
            <div className="rounded-xl border border-bordo/20 bg-bordo/5 p-3">
              <div className="flex items-center justify-between gap-2">
                <code className="truncate text-xs text-foreground">
                  {invLink}
                </code>
                <CopyButton value={invLink} tooltipText="Bağlantıyı kopyala" />
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">
                Bu linki müvekkilinize gönderin. Kayıt olduktan sonra otomatik
                eşleşeceksiniz.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
