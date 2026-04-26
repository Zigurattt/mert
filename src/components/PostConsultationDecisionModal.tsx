import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ScaleIcon,
  CheckCircle2,
  Repeat,
  XCircle,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Sparkles,
  Gavel,
  CalendarClock,
  Info,
  ShieldCheck,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { LEGAL_SERVICES, getServicesBySpecialization } from "@/constants/legalServices";

type DecisionOutcome = "case_opened" | "additional_session" | "no_case";

interface DepositRow {
  id: string;
  consultation_amount: number;
  status: string;
  session_mode: string;
  created_at: string;
  consulted_at: string | null;
  case_listing_id: string | null;
  client_id: string;
  lawyer_id: string;
  case_listings?: { title: string | null; specialization: string | null } | null;
  clients?: { name: string | null } | null;
}

interface LawyerService {
  id: string;
  service_name: string;
  price: number;
}

interface Props {
  depositId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCompleted?: () => void;
}

const cardOptions: Array<{
  value: DecisionOutcome;
  title: string;
  desc: string;
  icon: typeof CheckCircle2;
  tone: string;
}> = [
  {
    value: "case_opened",
    title: "Karar Verildi",
    desc: "Dava açılış kararı alındı; ücret ve ödeme planı belirleyeceğiz.",
    icon: CheckCircle2,
    tone: "border-emerald-500/40 bg-emerald-500/5 hover:bg-emerald-500/10",
  },
  {
    value: "additional_session",
    title: "Ek Bir Görüşme Daha",
    desc: "Daha net karar için bir ön görüşme daha planlanacak.",
    icon: Repeat,
    tone: "border-amber-500/40 bg-amber-500/5 hover:bg-amber-500/10",
  },
  {
    value: "no_case",
    title: "Dava Açılmayacak",
    desc: "Görüşme sonucu dava açılmama kararı; dosya kapatılacak.",
    icon: XCircle,
    tone: "border-rose-500/40 bg-rose-500/5 hover:bg-rose-500/10",
  },
];

const PostConsultationDecisionModal = ({
  depositId,
  open,
  onOpenChange,
  onCompleted,
}: Props) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deposit, setDeposit] = useState<DepositRow | null>(null);
  const [lawyerServices, setLawyerServices] = useState<LawyerService[]>([]);
  const [aautMin, setAautMin] = useState<number>(45000);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [outcome, setOutcome] = useState<DecisionOutcome | null>(null);

  // Step 2 — case selection
  const [changeCaseType, setChangeCaseType] = useState(false);
  const [selectedSpec, setSelectedSpec] = useState<string>("");
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");

  // Step 3 — fee/payment
  const [proposedTotal, setProposedTotal] = useState<number>(0);
  const [installments, setInstallments] = useState<number>(1);

  // Additional session step
  const [additionalAmount, setAdditionalAmount] = useState<number>(4000);

  // No-case confirmation
  const [confirmNoCase, setConfirmNoCase] = useState(false);

  // Fetch deposit + lawyer services on open
  useEffect(() => {
    if (!open || !depositId) return;
    setLoading(true);
    setStep(1);
    setOutcome(null);
    setChangeCaseType(false);
    setConfirmNoCase(false);

    (async () => {
      try {
        const { data: dep, error } = await supabase
          .from("consultation_deposits")
          .select(
            `id, consultation_amount, status, session_mode, created_at, consulted_at,
             case_listing_id, client_id, lawyer_id,
             case_listings(title, specialization),
             clients(name)`
          )
          .eq("id", depositId)
          .maybeSingle();

        if (error) throw error;
        if (!dep) {
          toast({ title: "Görüşme bulunamadı", variant: "destructive" });
          onOpenChange(false);
          return;
        }
        setDeposit(dep as any);

        const presetSpec = (dep as any).case_listings?.specialization || "";
        setSelectedSpec(presetSpec);

        // Avukatın aktif hizmetleri
        const { data: services } = await supabase
          .from("lawyer_services")
          .select("id, service_name, price")
          .eq("lawyer_id", (dep as any).lawyer_id)
          .eq("is_active", true);
        setLawyerServices((services as any) ?? []);
      } finally {
        setLoading(false);
      }
    })();
  }, [open, depositId, onOpenChange, toast]);

  // AAÜT alt sınır — seçilen specialization'a göre
  useEffect(() => {
    if (!selectedSpec) return;
    (async () => {
      const { data } = await supabase
        .from("aaut_lookup_table")
        .select("base_fee")
        .eq("specialization", selectedSpec)
        .maybeSingle();
      if (data?.base_fee) {
        const min = Number(data.base_fee);
        setAautMin(min);
        // Önerilen başlangıç ücreti AAÜT alt sınırı kadar
        setProposedTotal((curr) => (curr < min ? min : curr));
      }
    })();
  }, [selectedSpec]);

  const lawyerServicesForSpec = useMemo(() => {
    if (!selectedSpec) return [];
    return lawyerServices.filter((s) => s.service_name.startsWith(`${selectedSpec} -`));
  }, [lawyerServices, selectedSpec]);

  const allSpecsFromLawyerServices = useMemo(() => {
    const set = new Set<string>();
    lawyerServices.forEach((s) => {
      const spec = s.service_name.split(" - ")[0];
      if (spec) set.add(spec);
    });
    return Array.from(set);
  }, [lawyerServices]);

  const catalogServices = useMemo(() => {
    if (!selectedSpec) return [] as Array<{ id: string; name: string; baseFee: number }>;
    return getServicesBySpecialization(selectedSpec).map((s) => ({
      id: s.id,
      name: s.name,
      baseFee: s.baseFee,
    }));
  }, [selectedSpec]);

  // Submit — case_opened
  const submitCaseOpened = async () => {
    if (!deposit) return;
    if (!selectedSpec) {
      toast({ title: "Uzmanlık alanı seçiniz", variant: "destructive" });
      return;
    }
    if (proposedTotal < aautMin) {
      toast({
        title: "AAÜT Alt Sınırı",
        description: `Toplam ücret 2026 AAÜT asgari sınırı olan ${aautMin.toLocaleString(
          "tr-TR"
        )} ₺ altında olamaz.`,
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase.rpc("record_consultation_decision", {
        p_deposit_id: deposit.id,
        p_outcome: "case_opened",
        p_metadata: {
          specialization: selectedSpec,
          service_id: selectedServiceId || null,
          proposed_total: proposedTotal,
          installment_count: installments,
          consultation_credit: deposit.session_mode === "with_credit_option"
            ? deposit.consultation_amount
            : 0,
          changed_case_type: changeCaseType,
        },
      });
      if (error) throw error;
      const result = (data as any)?.[0];
      if (!result?.success) throw new Error(result?.message || "Karar kaydedilemedi");

      toast({
        title: "Karar Kaydedildi",
        description:
          "Ödeme planı önerisi müvekkile iletildi. Müvekkil onayladığında dava açılış belgelerini yükleyebileceksiniz.",
      });
      onCompleted?.();
      onOpenChange(false);
    } catch (e: any) {
      toast({
        title: "Hata",
        description: e.message || "Karar kaydedilemedi.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Submit — additional_session
  const submitAdditionalSession = async () => {
    if (!deposit) return;
    if (additionalAmount < 4000) {
      toast({
        title: "AAÜT Alt Sınırı",
        description: "Ön görüşme bedeli 2026 AAÜT asgari (4.000 ₺) altında olamaz.",
        variant: "destructive",
      });
      return;
    }
    setSubmitting(true);
    try {
      const { data, error } = await supabase.rpc("record_consultation_decision", {
        p_deposit_id: deposit.id,
        p_outcome: "additional_session",
        p_metadata: {
          proposed_consultation_amount: additionalAmount,
          notice:
            "Müvekkile bir ön görüşme daha yapılması önerildi. Müvekkil panelinden yeni randevuyu oluşturabilir.",
        },
      });
      if (error) throw error;
      const result = (data as any)?.[0];
      if (!result?.success) throw new Error(result?.message || "Karar kaydedilemedi");

      toast({
        title: "Ek Görüşme Önerisi Gönderildi",
        description:
          "Müvekkil bildirildi. Yeni ön görüşme randevusunu panelinden oluşturabilir.",
      });
      onCompleted?.();
      onOpenChange(false);
    } catch (e: any) {
      toast({ title: "Hata", description: e.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  // Submit — no_case
  const submitNoCase = async () => {
    if (!deposit) return;
    if (!confirmNoCase) {
      toast({
        title: "Onay Gerekli",
        description: "Dosyayı kapatmak için uyarıyı onaylamalısınız.",
        variant: "destructive",
      });
      return;
    }
    setSubmitting(true);
    try {
      const { data, error } = await supabase.rpc("record_consultation_decision", {
        p_deposit_id: deposit.id,
        p_outcome: "no_case",
        p_metadata: { closed_at: new Date().toISOString() },
      });
      if (error) throw error;
      const result = (data as any)?.[0];
      if (!result?.success) throw new Error(result?.message || "Karar kaydedilemedi");

      toast({
        title: "Dosya Kapatıldı",
        description:
          "Dava açılmama kararı kaydedildi. Müvekkilinize bilgilendirme gönderildi.",
      });
      onCompleted?.();
      onOpenChange(false);
    } catch (e: any) {
      toast({ title: "Hata", description: e.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const formatTl = (n: number) => `${Number(n).toLocaleString("tr-TR")} ₺`;

  const presetCaseTitle = deposit?.case_listings?.title;
  const presetSpec = deposit?.case_listings?.specialization;
  const isConsultationOnly = !deposit?.case_listing_id; // sadece danışmanlık → case yok
  const willCredit = deposit?.session_mode === "with_credit_option" && !!deposit?.consultation_amount;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ScaleIcon className="h-5 w-5 text-primary" />
            Görüşme Sonucu — Karar Adımı
          </DialogTitle>
          <DialogDescription>
            Müvekkil {deposit?.clients?.name ? <strong>{deposit.clients.name}</strong> : "müvekkiliniz"} ile
            yaptığınız ön değerlendirme görüşmesinin sonucunu sisteme yansıtın. Seçiminize göre
            sistem otomatik olarak bir sonraki adımı (ödeme planı, ek randevu veya dosya kapama)
            açacaktır.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="py-12 flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {/* ========== STEP 1 — Outcome selection ========== */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-3"
              >
                {willCredit && (
                  <Alert className="border-primary/30 bg-primary/5">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <AlertTitle className="text-sm">
                      Mahsup edilebilir bedel: {formatTl(deposit!.consultation_amount)}
                    </AlertTitle>
                    <AlertDescription className="text-xs">
                      Davayı kabul ederseniz bu tutar müvekkilin ilk taksitinden otomatik
                      düşülecektir.
                    </AlertDescription>
                  </Alert>
                )}

                <p className="text-sm font-medium">Görüşme sonucu nedir?</p>

                <div className="grid gap-2">
                  {cardOptions.map((opt) => {
                    const Icon = opt.icon;
                    const active = outcome === opt.value;
                    return (
                      <motion.button
                        key={opt.value}
                        type="button"
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => setOutcome(opt.value)}
                        className={`text-left rounded-lg border-2 p-4 transition-all ${opt.tone} ${
                          active ? "ring-2 ring-primary" : "border-opacity-40"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <Icon className="h-5 w-5 mt-0.5 text-foreground/80" />
                          <div className="flex-1">
                            <div className="font-semibold text-sm">{opt.title}</div>
                            <div className="text-xs text-muted-foreground mt-0.5">
                              {opt.desc}
                            </div>
                          </div>
                          {active && (
                            <Badge variant="default" className="text-[10px]">
                              Seçili
                            </Badge>
                          )}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    onClick={() => setStep(2)}
                    disabled={!outcome}
                    className="gap-2"
                  >
                    Devam Et
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* ========== STEP 2 — Branch by outcome ========== */}
            {step === 2 && outcome === "case_opened" && (
              <motion.div
                key="step2-case"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-4"
              >
                {!isConsultationOnly && (
                  <Card className="border-primary/20 bg-muted/30">
                    <CardContent className="pt-4 space-y-3">
                      <div>
                        <p className="text-xs text-muted-foreground">Müvekkilin başvurduğu dava</p>
                        <p className="font-semibold text-sm flex items-center gap-2">
                          <Gavel className="h-4 w-4 text-primary" />
                          {presetCaseTitle ?? "—"}
                        </p>
                        {presetSpec && (
                          <Badge variant="outline" className="mt-1 text-[10px]">
                            {presetSpec}
                          </Badge>
                        )}
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <Label className="text-sm">
                            Dava türünü/konusunu değiştirmek istiyor musunuz?
                          </Label>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Hayır = mevcut başvuru kullanılır. Evet = sizin hizmet verdiğiniz
                            alanlardan seçin.
                          </p>
                        </div>
                        <Switch
                          checked={changeCaseType}
                          onCheckedChange={(c) => {
                            setChangeCaseType(c);
                            if (!c) {
                              setSelectedSpec(presetSpec ?? "");
                              setSelectedServiceId("");
                            }
                          }}
                        />
                      </div>
                    </CardContent>
                  </Card>
                )}

                {(changeCaseType || isConsultationOnly) && (
                  <div className="space-y-3 rounded-lg border p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {isConsultationOnly
                        ? "Hangi dava türü açılacak?"
                        : "Yeni dava türünü seçin"}
                    </p>

                    <div>
                      <Label className="text-xs">Uzmanlık Alanı</Label>
                      <Select value={selectedSpec} onValueChange={setSelectedSpec}>
                        <SelectTrigger>
                          <SelectValue placeholder="Uzmanlık alanı seçiniz" />
                        </SelectTrigger>
                        <SelectContent>
                          {(allSpecsFromLawyerServices.length > 0
                            ? allSpecsFromLawyerServices
                            : Object.keys(LEGAL_SERVICES)
                          ).map((spec) => (
                            <SelectItem key={spec} value={spec}>
                              {spec}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {selectedSpec && (
                      <div>
                        <Label className="text-xs">Alt Hizmet / Dava Türü</Label>
                        <Select
                          value={selectedServiceId}
                          onValueChange={setSelectedServiceId}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Hizmet seçiniz" />
                          </SelectTrigger>
                          <SelectContent>
                            {/* Önce avukatın kendi hizmetleri */}
                            {lawyerServicesForSpec.map((s) => (
                              <SelectItem key={`own-${s.id}`} value={`own-${s.id}`}>
                                {s.service_name.replace(`${selectedSpec} - `, "")} · {formatTl(s.price)}
                              </SelectItem>
                            ))}
                            {/* Sonra katalogtan ek seçenekler */}
                            {catalogServices.map((s) => (
                              <SelectItem key={`cat-${s.id}`} value={`cat-${s.id}`}>
                                {s.name} · AAÜT {formatTl(s.baseFee)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(1)} className="gap-2">
                    <ArrowLeft className="h-4 w-4" />
                    Geri
                  </Button>
                  <Button
                    onClick={() => setStep(3)}
                    disabled={!selectedSpec}
                    className="gap-2"
                  >
                    Ücret Belirle
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 2 && outcome === "additional_session" && (
              <motion.div
                key="step2-add"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-4"
              >
                <Alert className="border-amber-500/30 bg-amber-500/5">
                  <Repeat className="h-4 w-4 text-amber-600" />
                  <AlertTitle className="text-sm">Ek Ön Görüşme Önerisi</AlertTitle>
                  <AlertDescription className="text-xs">
                    Müvekkile bir ön görüşme daha yapılmasını önereceksiniz. Müvekkil
                    panelinden randevuyu kendisi oluşturup ödemeyi tamamlayacak; bu kapsamda
                    yeniden bu karar ekranına yönlendirileceksiniz.
                  </AlertDescription>
                </Alert>

                <div>
                  <Label htmlFor="addAmount" className="text-sm">
                    Ek görüşme bedeli önerin (₺)
                  </Label>
                  <Input
                    id="addAmount"
                    type="number"
                    min={4000}
                    step={500}
                    value={additionalAmount}
                    onChange={(e) => setAdditionalAmount(Number(e.target.value))}
                  />
                  <p className="text-[11px] text-muted-foreground mt-1">
                    2026 AAÜT sözlü danışmanlık asgari sınırı: 4.000 ₺
                  </p>
                </div>

                <div className="flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(1)} className="gap-2">
                    <ArrowLeft className="h-4 w-4" />
                    Geri
                  </Button>
                  <Button
                    onClick={submitAdditionalSession}
                    disabled={submitting}
                    className="gap-2"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CalendarClock className="h-4 w-4" />
                    )}
                    Müvekkile Öneri Gönder
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 2 && outcome === "no_case" && (
              <motion.div
                key="step2-no"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-4"
              >
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Dosyayı Kapatmak Üzeresiniz</AlertTitle>
                  <AlertDescription className="text-xs space-y-2 mt-2">
                    <p>
                      Bu işlem dosyayı <strong>kapatır</strong> ve müvekkile "dava açılmama
                      kararı" bildirimi gönderir.
                    </p>
                    {willCredit ? (
                      <p>
                        Mahsup uygulanmayacağı için ön görüşme bedeli (
                        {formatTl(deposit!.consultation_amount)}) 48 saatlik itiraz süresi
                        sonunda emaneten size aktarılır.
                      </p>
                    ) : (
                      <p>
                        Görüşme bedeli emanete (escrow) bağlı olduğundan 48 saatlik itiraz
                        süresi sonunda hakediş havuzunuza yansır.
                      </p>
                    )}
                  </AlertDescription>
                </Alert>

                <label className="flex items-start gap-2 cursor-pointer rounded-md border p-3">
                  <input
                    type="checkbox"
                    checked={confirmNoCase}
                    onChange={(e) => setConfirmNoCase(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span className="text-xs leading-relaxed">
                    Müvekkilime sözlü olarak bilgi verdim, dava açılmaması yönünde ortak karar
                    aldık ve dosyanın kapatılmasını onaylıyorum.
                  </span>
                </label>

                <div className="flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(1)} className="gap-2">
                    <ArrowLeft className="h-4 w-4" />
                    Geri
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={submitNoCase}
                    disabled={submitting || !confirmNoCase}
                    className="gap-2"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                    Dosyayı Kapat
                  </Button>
                </div>
              </motion.div>
            )}

            {/* ========== STEP 3 — Fee & Payment Plan (case_opened only) ========== */}
            {step === 3 && outcome === "case_opened" && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-4"
              >
                <Alert className="border-primary/30 bg-primary/5">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  <AlertTitle className="text-sm">AAÜT Yasal Asgari Sınır</AlertTitle>
                  <AlertDescription className="text-xs">
                    Seçilen alan için 2026 AAÜT asgari sınırı:{" "}
                    <strong>{formatTl(aautMin)}</strong>. Toplam vekâlet ücreti bu tutarın
                    altına düşemez (1136 sk. m.164).
                  </AlertDescription>
                </Alert>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="total" className="text-sm">
                      Toplam Vekâlet Ücreti (₺)
                    </Label>
                    <Input
                      id="total"
                      type="number"
                      min={aautMin}
                      step={1000}
                      value={proposedTotal}
                      onChange={(e) => setProposedTotal(Number(e.target.value))}
                    />
                    {proposedTotal < aautMin && (
                      <p className="text-[11px] text-destructive mt-1">
                        AAÜT asgari sınırının altında olamaz.
                      </p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="inst" className="text-sm">
                      Taksit Sayısı
                    </Label>
                    <Select
                      value={String(installments)}
                      onValueChange={(v) => setInstallments(Number(v))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 6, 9, 12].map((n) => (
                          <SelectItem key={n} value={String(n)}>
                            {n === 1 ? "Tek Çekim" : `${n} Taksit`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {willCredit && (
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 space-y-1">
                    <p className="text-xs font-semibold flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                      Mahsup Önizlemesi
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Toplam: <strong>{formatTl(proposedTotal)}</strong> · Mahsup edilecek
                      ön görüşme: <strong>{formatTl(deposit!.consultation_amount)}</strong>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Müvekkilden tahsil edilecek net:{" "}
                      <strong className="text-emerald-700">
                        {formatTl(Math.max(proposedTotal - deposit!.consultation_amount, 0))}
                      </strong>
                    </p>
                  </div>
                )}

                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    Bu öneri müvekkile bildirim olarak gönderilecektir. Müvekkil onaylayınca
                    dava belgelerinizi yükleyebileceğiniz aşamaya geçilecektir.
                  </AlertDescription>
                </Alert>

                <div className="flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(2)} className="gap-2">
                    <ArrowLeft className="h-4 w-4" />
                    Geri
                  </Button>
                  <Button
                    onClick={submitCaseOpened}
                    disabled={submitting || proposedTotal < aautMin}
                    className="gap-2"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    Müvekkile Gönder
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PostConsultationDecisionModal;
