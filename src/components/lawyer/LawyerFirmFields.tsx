import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, ShieldAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { validateLawyerText } from "@/lib/compliance/advertisingBan";

export interface FirmData {
  firm_name: string | null;
  firm_role: string | null;
  firm_address: string | null;
  firm_website: string | null;
}

interface LawyerFirmFieldsProps {
  initialData?: Partial<FirmData>;
  onChange: (data: FirmData) => void;
}

const ROLE_OPTIONS = ["Kurucu", "Ortak", "Avukat", "Stajyer Avukat", "Of Counsel"];

/**
 * Optional law firm fields for lawyer profile.
 * Toggleable: solo lawyers can leave it empty; firm-affiliated lawyers fill it.
 * TBB advertising-ban filter applies to firm_name (also enforced via DB trigger).
 */
export const LawyerFirmFields = ({ initialData, onChange }: LawyerFirmFieldsProps) => {
  const hasInitial = !!(initialData?.firm_name || initialData?.firm_role || initialData?.firm_address);
  const [enabled, setEnabled] = useState<boolean>(hasInitial);
  const [data, setData] = useState<FirmData>({
    firm_name: initialData?.firm_name ?? null,
    firm_role: initialData?.firm_role ?? null,
    firm_address: initialData?.firm_address ?? null,
    firm_website: initialData?.firm_website ?? null,
  });
  const [nameError, setNameError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      onChange({ firm_name: null, firm_role: null, firm_address: null, firm_website: null });
    } else {
      onChange(data);
    }
  }, [enabled, data]);

  const update = (field: keyof FirmData, value: string) => {
    if (field === "firm_name") {
      const r = validateLawyerText(value);
      setNameError(r.ok ? null : r.reason || "Yasaklı ifade tespit edildi.");
    }
    setData(prev => ({ ...prev, [field]: value || null }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="w-5 h-5" />
          Hukuk Bürosu Bilgileri
          <span className="text-xs font-normal text-muted-foreground">(Opsiyonel)</span>
        </CardTitle>
        <CardDescription>
          Bir büroya bağlı çalışıyorsanız doldurun. Solo çalışıyorsanız bu bölümü pasif bırakabilirsiniz.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-2.5">
          <div className="space-y-0.5">
            <Label htmlFor="firm-toggle" className="text-sm font-medium">
              Bir büroda çalışıyorum
            </Label>
            <p className="text-xs text-muted-foreground">
              Açtığınızda büro adı, ünvan ve adres alanları kullanılabilir.
            </p>
          </div>
          <Switch id="firm-toggle" checked={enabled} onCheckedChange={setEnabled} />
        </div>

        {enabled && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="firm_name">Büro Adı</Label>
                <Input
                  id="firm_name"
                  value={data.firm_name ?? ""}
                  onChange={(e) => update("firm_name", e.target.value)}
                  placeholder="Örn: X Hukuk Bürosu"
                  aria-invalid={!!nameError}
                  maxLength={120}
                />
                {nameError && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" /> {nameError}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="firm_role">Ünvanınız</Label>
                <Select
                  value={data.firm_role ?? ""}
                  onValueChange={(v) => update("firm_role", v)}
                >
                  <SelectTrigger id="firm_role">
                    <SelectValue placeholder="Ünvan seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLE_OPTIONS.map((r) => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="firm_address">Büro Adresi</Label>
              <Input
                id="firm_address"
                value={data.firm_address ?? ""}
                onChange={(e) => update("firm_address", e.target.value)}
                placeholder="Tam adres (mahalle, cadde, no, ilçe, il)"
                maxLength={200}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="firm_website">Web Sitesi</Label>
              <Input
                id="firm_website"
                type="url"
                value={data.firm_website ?? ""}
                onChange={(e) => update("firm_website", e.target.value)}
                placeholder="https://..."
                maxLength={200}
              />
            </div>

            <Alert className="border-primary/20 bg-primary/5">
              <ShieldAlert className="h-4 w-4 text-primary" />
              <AlertDescription className="text-xs leading-relaxed">
                TBB Reklam Yasağı Yönetmeliği uyarınca büro adı; "en iyi", "garantili", "uzman", "referans" gibi
                ifadeler içeremez. Sistem bu filtreyi otomatik uygular.
              </AlertDescription>
            </Alert>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default LawyerFirmFields;
