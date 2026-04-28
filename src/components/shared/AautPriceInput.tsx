import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle2, Info, Wand2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { getAautBaseFeeSync, AAUT_LOOKUP } from "@/lib/marketplace/aautLookup";

/**
 * AAÜT canlı doğrulama girişi
 *
 * - Kullanıcı yazdıkça uzmanlık alanı için minimum ücret kontrolü yapar
 * - Altındaysa kırmızı ipucu + "Önerilen minimumu uygula" tek tık butonu
 * - Yeterliyse yeşil onay rozetini gösterir
 * - Boş alan / sadece sayı temizliği client tarafında yapılır
 *
 * Memory: Lawyer minimum fee cannot be lower than AAÜT 2025-2026.
 */
export interface AautPriceInputProps {
  value: number | "";
  onChange: (next: number | "") => void;
  specialization: string;
  label?: string;
  id?: string;
  placeholder?: string;
  className?: string;
  /** Doğrulama durumu üst bileşene de bildirilebilir */
  onValidityChange?: (valid: boolean, min: number) => void;
  /** Asgari TL cinsinden manuel override (varsayılan: AAÜT lookup) */
  minOverride?: number;
  disabled?: boolean;
}

const formatTRY = (n: number) =>
  n.toLocaleString("tr-TR", { maximumFractionDigits: 0 }) + " ₺";

export const AautPriceInput = ({
  value,
  onChange,
  specialization,
  label = "Hizmet Bedeli (TL)",
  id = "aaut-price",
  placeholder = "Örn. 45000",
  className,
  onValidityChange,
  minOverride,
  disabled,
}: AautPriceInputProps) => {
  const min = useMemo(() => {
    if (typeof minOverride === "number" && minOverride > 0) return minOverride;
    return getAautBaseFeeSync(specialization);
  }, [specialization, minOverride]);

  const numericValue = typeof value === "number" ? value : 0;
  const isEmpty = value === "" || value === 0;
  const isBelow = !isEmpty && numericValue < min;
  const isValid = !isEmpty && numericValue >= min;

  const [touched, setTouched] = useState(false);

  useEffect(() => {
    onValidityChange?.(isValid, min);
  }, [isValid, min, onValidityChange]);

  const handleChange = (raw: string) => {
    const cleaned = raw.replace(/[^\d]/g, "");
    if (cleaned === "") {
      onChange("");
      return;
    }
    onChange(Number(cleaned));
  };

  const applyMinimum = () => {
    onChange(min);
    setTouched(true);
  };

  const knownSpecialization = specialization in AAUT_LOOKUP;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id} className="text-sm font-medium">
          {label}
        </Label>
        <Badge
          variant="outline"
          className="text-[10px] font-normal bg-muted/40"
          title="2025-2026 AAÜT (Resmi Gazete 4 Kasım 2025)"
        >
          <Info className="w-3 h-3 mr-1" />
          AAÜT alt sınır: {formatTRY(min)}
        </Badge>
      </div>

      <div className="relative">
        <Input
          id={id}
          type="text"
          inputMode="numeric"
          value={value === "" ? "" : String(value)}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={() => setTouched(true)}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(
            "pr-10 transition-colors",
            isBelow && touched && "border-destructive focus-visible:ring-destructive",
            isValid && "border-emerald-500/60 focus-visible:ring-emerald-500/40",
          )}
          aria-invalid={isBelow && touched}
          aria-describedby={`${id}-feedback`}
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
          {isValid && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
          {isBelow && touched && (
            <AlertTriangle className="w-4 h-4 text-destructive" />
          )}
        </div>
      </div>

      <div id={`${id}-feedback`} className="min-h-[20px]">
        {isBelow && touched && (
          <div className="flex items-start justify-between gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-2.5 py-1.5">
            <p className="text-[11px] text-destructive leading-tight">
              Girilen tutar AAÜT 2025-2026 alt sınırının ({formatTRY(min)}) altında.
              TBB düzenlemesi uyarınca bu seviyenin altında ücret belirlenemez.
            </p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={applyMinimum}
              disabled={disabled}
              className="h-7 px-2 text-[11px] border-destructive/40 text-destructive hover:bg-destructive/10 shrink-0"
            >
              <Wand2 className="w-3 h-3 mr-1" />
              Minimumu uygula
            </Button>
          </div>
        )}
        {isValid && touched && (
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            AAÜT alt sınırı karşılanıyor.
          </p>
        )}
        {!touched && !knownSpecialization && (
          <p className="text-[11px] text-muted-foreground italic">
            Uzmanlık alanı tablo dışı — varsayılan Asliye Hukuk alt sınırı uygulandı.
          </p>
        )}
      </div>
    </div>
  );
};

export default AautPriceInput;
