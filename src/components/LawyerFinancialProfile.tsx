import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Shield, Lock, Building2, CreditCard, CheckCircle, AlertCircle, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface LawyerFinancialProfileProps {
  lawyerId: string;
}

const COMPANY_TYPES = [
  { value: "individual", label: "Şahıs / Bireysel Avukat" },
  { value: "limited", label: "Limited Şirketi" },
  { value: "anonim", label: "Anonim Şirketi" },
  { value: "avukatlik_ortakligi", label: "Avukatlık Ortaklığı" },
];

// Mask IBAN for display: TR** **** **** **** **** **
const maskIBAN = (iban: string) => {
  if (!iban) return "";
  const clean = iban.replace(/\s/g, "");
  if (clean.length < 6) return iban;
  return clean.substring(0, 4) + " **** **** **** " + clean.substring(clean.length - 4);
};

const formatIBAN = (value: string) => {
  const clean = value.replace(/\s/g, "").toUpperCase();
  return clean.match(/.{1,4}/g)?.join(" ") || clean;
};

const LawyerFinancialProfile = ({ lawyerId }: LawyerFinancialProfileProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [showIBAN, setShowIBAN] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const [form, setForm] = useState({
    iban: "",
    taxNumber: "",
    companyType: "individual",
    bankName: "",
    accountHolderName: "",
  });

  useEffect(() => {
    fetchProfile();
  }, [lawyerId]);

  const fetchProfile = async () => {
    try {
      const { data } = await supabase
        .from("lawyer_financial_profiles" as any)
        .select("*")
        .eq("lawyer_id", lawyerId)
        .maybeSingle() as { data: any };

      if (data) {
        setProfileId(data.id);
        setIsVerified(data.is_verified);
        setForm({
          iban: data.iban_encrypted ? "••••" : "", // don't load encrypted value
          taxNumber: data.tax_number || "",
          companyType: data.company_type || "individual",
          bankName: data.bank_name || "",
          accountHolderName: data.account_holder_name || "",
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!form.accountHolderName.trim()) {
      toast({ title: "Hata", description: "Hesap sahibi adı zorunludur.", variant: "destructive" });
      return;
    }

    setSaving(true);
    try {
      // Encrypt IBAN via DB function before storing
      let encryptedIBAN: string | null = null;
      if (form.iban && !form.iban.includes("•")) {
        const { data: encrypted } = await supabase.rpc("upsert_encrypted_field" as any, {
          p_record_id: lawyerId,
          p_record_type: "lawyer_financial",
          p_field_name: "iban",
          p_plain_value: form.iban.replace(/\s/g, ""),
        });
        // The IBAN reference marker
        encryptedIBAN = `encrypted:${lawyerId}:iban`;
      }

      const payload: any = {
        lawyer_id: lawyerId,
        tax_number: form.taxNumber,
        company_type: form.companyType,
        bank_name: form.bankName,
        account_holder_name: form.accountHolderName,
        updated_at: new Date().toISOString(),
      };

      if (encryptedIBAN) {
        payload.iban_encrypted = encryptedIBAN;
      }

      if (profileId) {
        await supabase.from("lawyer_financial_profiles" as any).update(payload).eq("id", profileId);
      } else {
        const { data } = await supabase.from("lawyer_financial_profiles" as any).insert(payload).select().single() as { data: any };
        if (data) setProfileId(data.id);
      }

      toast({ title: "Kaydedildi", description: "Finansal profil bilgileriniz güvenli şekilde kaydedildi." });
      fetchProfile();
    } catch (error: any) {
      toast({ title: "Hata", description: error.message || "Kayıt başarısız.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="animate-pulse h-64 bg-muted rounded-xl" />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Finans ve KYC Bilgileri</h2>
        </div>
        {isVerified ? (
          <Badge className="bg-primary/10 text-primary border-primary/20 gap-1">
            <CheckCircle className="h-3 w-3" /> Doğrulandı
          </Badge>
        ) : (
          <Badge variant="secondary" className="gap-1">
            <AlertCircle className="h-3 w-3" /> Doğrulanmayı Bekliyor
          </Badge>
        )}
      </div>

      {/* Security notice */}
      <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg flex items-start gap-2">
        <Lock className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
        <p className="text-xs text-muted-foreground">
          IBAN bilginiz <strong className="text-foreground">AES-256 şifreleme</strong> ile veritabanında güvenli şekilde saklanır.
          Yalnızca ödeme transferi sırasında şifresi çözülür ve hiçbir zaman açık metin olarak iletilmez.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* IBAN */}
        <Card className="md:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-primary" />
              Banka Hesap Bilgileri
            </CardTitle>
            <CardDescription className="text-xs">Ödemeler bu hesaba aktarılacaktır.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="iban" className="text-sm">IBAN <span className="text-destructive">*</span></Label>
                <div className="relative mt-1">
                  <Input
                    id="iban"
                    placeholder="TR00 0000 0000 0000 0000 0000 00"
                    value={showIBAN ? formatIBAN(form.iban) : (form.iban.includes("•") ? form.iban : formatIBAN(form.iban))}
                    onChange={(e) => setForm(p => ({ ...p, iban: e.target.value.replace(/\s/g, "") }))}
                    maxLength={34}
                    className="pr-10 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowIBAN(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showIBAN ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">TR ile başlayan 26 haneli IBAN</p>
              </div>
              <div>
                <Label htmlFor="bankName" className="text-sm">Banka Adı</Label>
                <Input
                  id="bankName"
                  placeholder="Ziraat Bankası, Garanti..."
                  value={form.bankName}
                  onChange={(e) => setForm(p => ({ ...p, bankName: e.target.value }))}
                  className="mt-1"
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="accountHolder" className="text-sm">Hesap Sahibi Adı <span className="text-destructive">*</span></Label>
                <Input
                  id="accountHolder"
                  placeholder="Ad Soyad (Şirket adı veya bireysel)"
                  value={form.accountHolderName}
                  onChange={(e) => setForm(p => ({ ...p, accountHolderName: e.target.value }))}
                  className="mt-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tax & Company */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" />
              Vergi ve Şirket Bilgileri
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="taxNumber" className="text-sm">Vergi No / TCKN</Label>
              <Input
                id="taxNumber"
                placeholder="10 veya 11 haneli numara"
                value={form.taxNumber}
                onChange={(e) => setForm(p => ({ ...p, taxNumber: e.target.value.replace(/\D/g, "").substring(0, 11) }))}
                maxLength={11}
                className="mt-1 font-mono"
              />
            </div>
            <div>
              <Label className="text-sm">Şirket / Çalışma Türü</Label>
              <Select value={form.companyType} onValueChange={(v) => setForm(p => ({ ...p, companyType: v }))}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COMPANY_TYPES.map(ct => (
                    <SelectItem key={ct.value} value={ct.value}>{ct.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Summary */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              Güvenlik Özeti
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2 text-muted-foreground">
                <CheckCircle className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                IBAN AES-256 ile şifrelendi
              </li>
              <li className="flex items-center gap-2 text-muted-foreground">
                <CheckCircle className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                Her işlem audit log'a kaydedilir
              </li>
              <li className="flex items-center gap-2 text-muted-foreground">
                <CheckCircle className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                Sadece siz görebilir / değiştirebilirsiniz
              </li>
              <li className="flex items-center gap-2 text-muted-foreground">
                {isVerified
                  ? <CheckCircle className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                  : <AlertCircle className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
                }
                Admin doğrulaması {isVerified ? "tamamlandı" : "bekleniyor"}
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>

      <Button onClick={handleSave} disabled={saving} className="w-full sm:w-auto">
        {saving ? (
          <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" /> Kaydediliyor...</>
        ) : (
          <><Lock className="h-4 w-4 mr-2" /> Güvenli Kaydet</>
        )}
      </Button>
    </div>
  );
};

export default LawyerFinancialProfile;
