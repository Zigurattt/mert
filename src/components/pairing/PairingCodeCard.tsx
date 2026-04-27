import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import {
  KeyRound,
  RefreshCw,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { formatCodeForDisplay, maskCode } from "@/lib/pairing/codeFormat";
import { cn } from "@/lib/utils";

interface PairingCodeCardProps {
  role: "lawyer" | "client";
  /** Currently active prefix from `get_my_pairing_code_meta`, or null if no code yet */
  initialPrefix: string | null;
  hasCode: boolean;
  onGenerated?: (prefix: string) => void;
}

/**
 * Reusable card that lets a user generate / rotate their personal pairing
 * code. The plain text is shown ONCE on generation; afterwards only the
 * masked prefix is visible. Code data lives in component state — never
 * persisted to localStorage.
 */
export function PairingCodeCard({
  role,
  initialPrefix,
  hasCode,
  onGenerated,
}: PairingCodeCardProps) {
  const [prefix, setPrefix] = useState<string | null>(initialPrefix);
  const [exists, setExists] = useState<boolean>(hasCode);
  const [plainCode, setPlainCode] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(false);

  const isLawyer = role === "lawyer";
  const accent = isLawyer ? "AVK" : "MVK";
  const audience = isLawyer ? "müvekkillerinize" : "avukatınıza";

  const handleGenerate = async () => {
    if (
      exists &&
      !window.confirm(
        "Mevcut kodunuz pasifleştirilecek ve yeni bir kod oluşturulacak. Emin misiniz?",
      )
    ) {
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke(
        "generate-pairing-code",
        { body: { role } },
      );
      if (error || !data?.success) {
        throw new Error(data?.error ?? error?.message ?? "Kod oluşturulamadı");
      }
      const code = data.code as string;
      const newPrefix = data.prefix as string;
      setPlainCode(code);
      setPrefix(newPrefix);
      setExists(true);
      setRevealed(true);
      onGenerated?.(newPrefix);
      toast.success("Yeni eşleşme kodunuz hazır.", {
        description: "Kodu güvenli bir yere kaydedin — bir daha gösterilmez.",
      });
    } catch (e: any) {
      toast.error(e?.message ?? "Kod oluşturulamadı.");
    } finally {
      setLoading(false);
    }
  };

  const displayCode = revealed && plainCode
    ? formatCodeForDisplay(plainCode)
    : maskCode(prefix);

  return (
    <Card className="border-bordo/20 bg-gradient-to-br from-card via-card to-bordo/5">
      <CardContent className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-bordo/10 text-bordo">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg leading-tight text-foreground">
                Eşleşme Kodum
              </h3>
              <p className="text-xs text-muted-foreground">
                {accent} ile başlayan benzersiz kodunuz — şifreli saklanır.
              </p>
            </div>
          </div>
          <Badge
            variant="outline"
            className="border-bordo/30 bg-bordo/5 text-bordo"
          >
            <ShieldCheck className="mr-1 h-3 w-3" />
            Şifreli
          </Badge>
        </div>

        <div className="mt-5 rounded-2xl border border-foreground/10 bg-background/60 p-4">
          <div className="flex items-center justify-between gap-3">
            <code
              className={cn(
                "select-all font-mono text-base sm:text-lg tracking-wider text-foreground",
                !exists && "text-muted-foreground",
              )}
              data-private="true"
            >
              {exists ? displayCode : "Henüz kod oluşturmadınız"}
            </code>
            {exists && plainCode && (
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setRevealed((r) => !r)}
                className="h-8 w-8 shrink-0"
                aria-label={revealed ? "Kodu gizle" : "Kodu göster"}
              >
                {revealed ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            )}
          </div>
          {plainCode && revealed && (
            <p className="mt-2 text-[11px] text-amber-600">
              ⚠️ Kod yalnızca bu ekranda gösterilir. Yenilediğinizde eski kod
              geçersiz olur.
            </p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {plainCode && revealed && (
            <CopyButton
              value={formatCodeForDisplay(plainCode)}
              size="default"
              tooltipText="Kodu kopyala"
              successText="Kod kopyalandı"
              className="h-9 w-9"
            />
          )}
          <Button
            onClick={handleGenerate}
            disabled={loading}
            variant={exists ? "outline" : "default"}
            className={cn(
              !exists && "bg-bordo text-bordo-foreground hover:bg-bordo/90",
            )}
          >
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : exists ? (
              <RefreshCw className="mr-2 h-4 w-4" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            {exists ? "Yeni kod oluştur" : "Kodumu oluştur"}
          </Button>
        </div>

        <p className="mt-4 text-xs text-muted-foreground leading-relaxed">
          Kodunuzu {audience} verdiğinizde tek tıkla eşleşebilirsiniz. Tüm
          mesajlaşma, randevu, dava ve ödeme akışları otomatik açılır.
        </p>
      </CardContent>
    </Card>
  );
}
