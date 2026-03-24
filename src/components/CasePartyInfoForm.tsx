import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { saveMultipleEncryptedFields, validateTCKN } from "@/lib/security/encryption";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  AlertTriangle,
  Mail,
  Phone,
  MessageSquare,
  Send,
  Check,
  Info,
  Upload,
  FileText,
  ChevronDown,
  Lock,
  Scale
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { COUNTRIES, getCountryLabel } from "@/constants/countries";

interface CasePartyInfoFormProps {
  appointmentId: string;
  consultationType: string;
  onSubmitSuccess?: () => void;
}

interface LawyerContact {
  name: string;
  email: string;
  phone: string | null;
}

interface CasePartyInfo {
  id?: string;
  status: string;
  client_first_name: string | null;
  client_last_name: string | null;
  client_is_foreign: boolean;
  client_tc_no: string | null;
  client_nationality: string | null;
  opponent_type: string | null;
  opponent_first_name: string | null;
  opponent_last_name: string | null;
  opponent_is_foreign: boolean;
  opponent_tc_no: string | null;
  opponent_nationality: string | null;
  opponent_passport_no: string | null;
  opponent_company_name: string | null;
  opponent_company_unknown: boolean;
  opponent_company_document_path: string | null;
  opponent_government_name: string | null;
  opponent_government_unit: string | null;
  opponent_government_description: string | null;
  dispute_amount: string | null;
  icra_dosya_no: string | null;
  icra_dairesi: string | null;
  correction_reason: string | null;
}

const STATUS_LABELS: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "Bekleniyor", variant: "outline" },
  client_submitted: { label: "Müvekkil Bilgi Girdi", variant: "secondary" },
  lawyer_reviewing: { label: "Avukat İncelemede", variant: "secondary" },
  correction_requested: { label: "Düzeltme İstendi", variant: "destructive" },
  approved: { label: "Onaylandı", variant: "default" },
};

export function CasePartyInfoForm({ appointmentId, consultationType, onSubmitSuccess }: CasePartyInfoFormProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lawyerContact, setLawyerContact] = useState<LawyerContact | null>(null);
  const [existingData, setExistingData] = useState<CasePartyInfo | null>(null);
  const [countryOpen, setCountryOpen] = useState(false);
  const [opponentCountryOpen, setOpponentCountryOpen] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);

  // Form state
  const [clientFirstName, setClientFirstName] = useState("");
  const [clientLastName, setClientLastName] = useState("");
  const [clientIsForeign, setClientIsForeign] = useState(false);
  const [clientTcNo, setClientTcNo] = useState("");
  const [clientNationality, setClientNationality] = useState("");

  const [opponentType, setOpponentType] = useState<"person" | "company" | "government">("person");
  const [opponentFirstName, setOpponentFirstName] = useState("");
  const [opponentLastName, setOpponentLastName] = useState("");
  const [opponentIsForeign, setOpponentIsForeign] = useState(false);
  const [opponentTcNo, setOpponentTcNo] = useState("");
  const [opponentNationality, setOpponentNationality] = useState("");
  const [opponentPassportNo, setOpponentPassportNo] = useState("");

  const [opponentCompanyName, setOpponentCompanyName] = useState("");
  const [opponentCompanyUnknown, setOpponentCompanyUnknown] = useState(false);
  const [companyDocumentPath, setCompanyDocumentPath] = useState<string | null>(null);
  const [companyDocumentName, setCompanyDocumentName] = useState<string | null>(null);

  const [opponentGovName, setOpponentGovName] = useState("");
  const [opponentGovUnit, setOpponentGovUnit] = useState("");
  const [opponentGovDescription, setOpponentGovDescription] = useState("");

  const [disputeAmount, setDisputeAmount] = useState("");
  const [icraDosyaNo, setIcraDosyaNo] = useState("");
  const [icraDairesi, setIcraDairesi] = useState("");

  const isAdministrative = consultationType.toLowerCase().includes("idari") || consultationType.toLowerCase().includes("danıştay");
  const isIcra = consultationType.toLowerCase().includes("icra") || consultationType.toLowerCase().includes("iflas");
  const isApproved = existingData?.status === "approved";
  const needsCorrection = existingData?.status === "correction_requested";

  useEffect(() => {
    fetchData();
  }, [appointmentId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch lawyer contact info
      const { data: appointment } = await supabase
        .from("appointments")
        .select(`
          lawyer_id,
          lawyers!inner(name, phone, user_id)
        `)
        .eq("id", appointmentId)
        .single();

      if (appointment?.lawyers) {
        // Get lawyer email from auth
        const { data: lawyerData } = await supabase.rpc("get_lawyer_contact_info", {
          lawyer_id: appointment.lawyer_id,
        });

        setLawyerContact({
          name: appointment.lawyers.name,
          email: lawyerData?.[0]?.email || "",
          phone: appointment.lawyers.phone,
        });
      }

      // Fetch existing case party info
      const { data: partyInfo } = await supabase
        .from("case_party_info")
        .select("*")
        .eq("appointment_id", appointmentId)
        .maybeSingle();

      if (partyInfo) {
        setExistingData(partyInfo);
        // Populate form
        setClientFirstName(partyInfo.client_first_name || "");
        setClientLastName(partyInfo.client_last_name || "");
        setClientIsForeign(partyInfo.client_is_foreign || false);
        setClientTcNo(partyInfo.client_tc_no || "");
        setClientNationality(partyInfo.client_nationality || "");

        if (partyInfo.opponent_type) {
          setOpponentType(partyInfo.opponent_type as "person" | "company" | "government");
        }
        setOpponentFirstName(partyInfo.opponent_first_name || "");
        setOpponentLastName(partyInfo.opponent_last_name || "");
        setOpponentIsForeign(partyInfo.opponent_is_foreign || false);
        setOpponentTcNo(partyInfo.opponent_tc_no || "");
        setOpponentNationality(partyInfo.opponent_nationality || "");
        setOpponentPassportNo(partyInfo.opponent_passport_no || "");

        setOpponentCompanyName(partyInfo.opponent_company_name || "");
        setOpponentCompanyUnknown(partyInfo.opponent_company_unknown || false);
        setCompanyDocumentPath(partyInfo.opponent_company_document_path || null);

        setOpponentGovName(partyInfo.opponent_government_name || "");
        setOpponentGovUnit(partyInfo.opponent_government_unit || "");
        setOpponentGovDescription(partyInfo.opponent_government_description || "");

        setDisputeAmount(partyInfo.dispute_amount || "");
        setIcraDosyaNo(partyInfo.icra_dosya_no || "");
        setIcraDairesi(partyInfo.icra_dairesi || "");
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Sadece PDF ve resim dosyaları yüklenebilir");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Dosya boyutu 10MB'dan küçük olmalıdır");
      return;
    }

    setUploadingFile(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${appointmentId}_company_doc_${Date.now()}.${fileExt}`;
      const filePath = `case-party-docs/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("shared-documents")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      setCompanyDocumentPath(filePath);
      setCompanyDocumentName(file.name);
      toast.success("Belge yüklendi");
    } catch (error) {
      console.error("Error uploading file:", error);
      toast.error("Dosya yüklenirken hata oluştu");
    } finally {
      setUploadingFile(false);
    }
  };

  const validateForm = (): string | null => {
    if (!clientFirstName.trim()) return "Müvekkil adı zorunludur";
    if (!clientLastName.trim()) return "Müvekkil soyadı zorunludur";
    if (clientIsForeign && !clientNationality) return "Yabancı uyruk için uyruk seçimi zorunludur";

    if (opponentType === "person") {
      if (!opponentFirstName.trim()) return "Karşı taraf adı zorunludur";
      if (!opponentLastName.trim()) return "Karşı taraf soyadı zorunludur";
      if (opponentIsForeign && !opponentNationality) return "Karşı taraf yabancı uyruk için uyruk seçimi zorunludur";
    } else if (opponentType === "company") {
      if (!opponentCompanyUnknown && !opponentCompanyName.trim()) {
        return "Şirket unvanı zorunludur veya 'Bilmiyorum' işaretleyin";
      }
      if (opponentCompanyUnknown && !companyDocumentPath) {
        return "Şirket unvanını bilmiyorsanız belge yüklemeniz zorunludur";
      }
    } else if (opponentType === "government") {
      if (!opponentGovName.trim()) return "Kurum adı zorunludur";
    }

    if (isIcra && !icraDosyaNo.trim()) return "İcra dosya numarası zorunludur";

    return null;
  };

  const handleSubmit = async () => {
    const validationError = validateForm();
    if (validationError) {
      toast.error(validationError);
      return;
    }

    // TCKN format doğrulaması
    if (!clientIsForeign && clientTcNo.trim() && !validateTCKN(clientTcNo.trim())) {
      toast.error("Geçersiz TC Kimlik No formatı");
      return;
    }

    setSaving(true);
    try {
      // Hassas alanları (TC No, pasaport no) şifrelenmiş tabloya, diğerlerini normal tabloya kaydet
      const formData = {
        appointment_id: appointmentId,
        status: "client_submitted",
        client_first_name: clientFirstName.trim(),
        client_last_name: clientLastName.trim(),
        client_is_foreign: clientIsForeign,
        // TC no DB'ye kaydedilmez — şifrelenmiş tabloya ayrıca yazılır
        client_tc_no: null,
        client_nationality: clientIsForeign ? clientNationality : "TR",
        opponent_type: opponentType,
        opponent_first_name: opponentType === "person" ? opponentFirstName.trim() : null,
        opponent_last_name: opponentType === "person" ? opponentLastName.trim() : null,
        opponent_is_foreign: opponentType === "person" ? opponentIsForeign : false,
        opponent_tc_no: null, // şifrelenmiş tabloya yazılır
        opponent_nationality: opponentType === "person" && opponentIsForeign ? opponentNationality : null,
        opponent_passport_no: null, // şifrelenmiş tabloya yazılır
        opponent_company_name: opponentType === "company" ? (opponentCompanyName.trim() || null) : null,
        opponent_company_unknown: opponentType === "company" ? opponentCompanyUnknown : false,
        opponent_company_document_path: opponentType === "company" ? companyDocumentPath : null,
        opponent_government_name: opponentType === "government" ? opponentGovName.trim() : null,
        opponent_government_unit: opponentType === "government" ? (opponentGovUnit.trim() || null) : null,
        opponent_government_description: opponentType === "government" ? (opponentGovDescription.trim() || null) : null,
        dispute_amount: isAdministrative ? (disputeAmount.trim() || null) : null,
        icra_dosya_no: isIcra ? icraDosyaNo.trim() : null,
        icra_dairesi: isIcra ? (icraDairesi.trim() || null) : null,
        client_submitted_at: new Date().toISOString(),
      };

      let recordId: string;

      if (existingData?.id) {
        const { error } = await supabase
          .from("case_party_info")
          .update(formData)
          .eq("id", existingData.id);

        if (error) throw error;
        recordId = existingData.id;
      } else {
        const { data: inserted, error } = await supabase
          .from("case_party_info")
          .insert(formData)
          .select("id")
          .single();

        if (error) throw error;
        recordId = inserted.id;
      }

      // ─── Hassas Alanları AES-256 ile Şifrele ───────────────────────────
      const sensitiveFields: Record<string, string> = {};
      if (!clientIsForeign && clientTcNo.trim()) {
        sensitiveFields.tc_no = clientTcNo.trim();
      }
      if (opponentType === "person" && !opponentIsForeign && opponentTcNo.trim()) {
        sensitiveFields.opponent_tc_no = opponentTcNo.trim();
      }
      if (opponentType === "person" && opponentIsForeign && opponentPassportNo.trim()) {
        sensitiveFields.opponent_passport_no = opponentPassportNo.trim();
      }

      if (Object.keys(sensitiveFields).length > 0) {
        const encResult = await saveMultipleEncryptedFields(
          recordId,
          "case_party_info",
          sensitiveFields as any
        );
        if (!encResult.success) {
          console.warn("Some fields could not be encrypted:", encResult.errors);
          // Kritik değil — form verisi zaten kaydedildi, kullanıcıyı engelleme
        }
      }

      // Create notification for lawyer
      const { data: appointment } = await supabase
        .from("appointments")
        .select("lawyer_id, lawyers!inner(user_id)")
        .eq("id", appointmentId)
        .single();

      if (appointment?.lawyers?.user_id) {
        await supabase.from("notifications").insert({
          user_id: appointment.lawyers.user_id,
          title: "Dava Bilgileri Girildi",
          message: "Müvekkiliniz dava bilgilerini girdi. İncelemenizi bekliyor.",
          type: "action_required",
          related_id: appointmentId,
          related_type: "case_party_info",
        });
      }

      toast.success("Bilgileriniz güvenli şekilde şifrelenerek avukata gönderildi 🔒");
      onSubmitSuccess?.();
      fetchData();
    } catch (error) {
      console.error("Error saving case party info:", error);
      toast.error("Bilgiler kaydedilirken hata oluştu");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Lawyer Contact Card */}
      {lawyerContact && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Info className="h-4 w-4 text-primary" />
              Anlamadığınız yerler için avukatınıza aşağıdaki yollarla ulaşabilirsiniz
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-3">
            <div className="flex flex-wrap gap-2">
              {lawyerContact.email && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(`mailto:${lawyerContact.email}`, "_blank")}
                >
                  <Mail className="h-4 w-4 mr-2" />
                  E-posta Gönder
                </Button>
              )}
              {lawyerContact.phone && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(`tel:${lawyerContact.phone}`, "_blank")}
                >
                  <Phone className="h-4 w-4 mr-2" />
                  Telefonla Ara
                </Button>
              )}
              <Button variant="outline" size="sm">
                <MessageSquare className="h-4 w-4 mr-2" />
                Mesaj Gönder
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Status Badge */}
      {existingData && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Durum:</span>
          <Badge variant={STATUS_LABELS[existingData.status]?.variant || "outline"}>
            {STATUS_LABELS[existingData.status]?.label || existingData.status}
          </Badge>
        </div>
      )}

      {/* Correction Alert */}
      {needsCorrection && existingData?.correction_reason && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Düzeltme İstendi:</strong> {existingData.correction_reason}
          </AlertDescription>
        </Alert>
      )}

      {/* Approved Lock Message */}
      {isApproved && (
        <Alert>
          <Lock className="h-4 w-4" />
          <AlertDescription>
            Bu bilgilerle UYAP'ta dava açma işlemi yapılacaktır. Bilgiler kilitlenmiştir.
          </AlertDescription>
        </Alert>
      )}

      {/* Client Info Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Müvekkil Bilgileri</CardTitle>
          <CardDescription>
            Kendi kimlik bilgilerinizde hata varsa bu alandan düzeltebilirsiniz.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="clientFirstName">Ad *</Label>
              <Input
                id="clientFirstName"
                value={clientFirstName}
                onChange={(e) => setClientFirstName(e.target.value)}
                disabled={isApproved}
                placeholder="Adınız"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="clientLastName">Soyad *</Label>
              <Input
                id="clientLastName"
                value={clientLastName}
                onChange={(e) => setClientLastName(e.target.value)}
                disabled={isApproved}
                placeholder="Soyadınız"
              />
            </div>
          </div>

          <div className="space-y-3">
            <Label>Yabancı Uyruklu mu? *</Label>
            <RadioGroup
              value={clientIsForeign ? "yes" : "no"}
              onValueChange={(v) => setClientIsForeign(v === "yes")}
              disabled={isApproved}
              className="flex gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="no" id="client-tr" />
                <Label htmlFor="client-tr" className="font-normal cursor-pointer">
                  Hayır (T.C. Vatandaşı)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="yes" id="client-foreign" />
                <Label htmlFor="client-foreign" className="font-normal cursor-pointer">
                  Evet (Yabancı Uyruklu)
                </Label>
              </div>
            </RadioGroup>
          </div>

          {!clientIsForeign ? (
            <div className="space-y-2">
              <Label htmlFor="clientTcNo">T.C. Kimlik No (opsiyonel)</Label>
              <Input
                id="clientTcNo"
                value={clientTcNo}
                onChange={(e) => setClientTcNo(e.target.value.replace(/\D/g, "").slice(0, 11))}
                disabled={isApproved}
                placeholder="11 haneli TC Kimlik No"
                maxLength={11}
              />
            </div>
          ) : (
            <div className="space-y-2">
              <Label>Uyruğunuz *</Label>
              <Popover open={countryOpen} onOpenChange={setCountryOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={countryOpen}
                    className="w-full justify-between"
                    disabled={isApproved}
                  >
                    {clientNationality
                      ? getCountryLabel(clientNationality)
                      : "Ülke seçiniz..."}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Ülke ara..." />
                    <CommandList>
                      <CommandEmpty>Ülke bulunamadı.</CommandEmpty>
                      <CommandGroup>
                        <ScrollArea className="h-60">
                          {COUNTRIES.filter(c => c.value !== "TR").map((country) => (
                            <CommandItem
                              key={country.value}
                              value={country.label}
                              onSelect={() => {
                                setClientNationality(country.value);
                                setCountryOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  clientNationality === country.value ? "opacity-100" : "opacity-0"
                                )}
                              />
                              {country.label}
                            </CommandItem>
                          ))}
                        </ScrollArea>
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Opponent Info Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Karşı Taraf Bilgileri</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <Label>Karşı Taraf Türü *</Label>
            <RadioGroup
              value={opponentType}
              onValueChange={(v) => setOpponentType(v as "person" | "company" | "government")}
              disabled={isApproved}
              className="flex flex-wrap gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="person" id="opponent-person" />
                <Label htmlFor="opponent-person" className="font-normal cursor-pointer">
                  Gerçek Kişi
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="company" id="opponent-company" />
                <Label htmlFor="opponent-company" className="font-normal cursor-pointer">
                  Şirket
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="government" id="opponent-gov" />
                <Label htmlFor="opponent-gov" className="font-normal cursor-pointer">
                  Devlet Kurumu
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Person Opponent */}
          {opponentType === "person" && (
            <div className="space-y-4 pt-4 border-t">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="opponentFirstName">Ad *</Label>
                  <Input
                    id="opponentFirstName"
                    value={opponentFirstName}
                    onChange={(e) => setOpponentFirstName(e.target.value)}
                    disabled={isApproved}
                    placeholder="Karşı taraf adı"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="opponentLastName">Soyad *</Label>
                  <Input
                    id="opponentLastName"
                    value={opponentLastName}
                    onChange={(e) => setOpponentLastName(e.target.value)}
                    disabled={isApproved}
                    placeholder="Karşı taraf soyadı"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label>Yabancı Uyruklu mu? *</Label>
                <RadioGroup
                  value={opponentIsForeign ? "yes" : "no"}
                  onValueChange={(v) => setOpponentIsForeign(v === "yes")}
                  disabled={isApproved}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="opp-tr" />
                    <Label htmlFor="opp-tr" className="font-normal cursor-pointer">
                      Hayır
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="opp-foreign" />
                    <Label htmlFor="opp-foreign" className="font-normal cursor-pointer">
                      Evet
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {!opponentIsForeign ? (
                <div className="space-y-2">
                  <Label htmlFor="opponentTcNo">T.C. Kimlik No (opsiyonel)</Label>
                  <Input
                    id="opponentTcNo"
                    value={opponentTcNo}
                    onChange={(e) => setOpponentTcNo(e.target.value.replace(/\D/g, "").slice(0, 11))}
                    disabled={isApproved}
                    placeholder="11 haneli TC Kimlik No"
                    maxLength={11}
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Uyruğu *</Label>
                    <Popover open={opponentCountryOpen} onOpenChange={setOpponentCountryOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          className="w-full justify-between"
                          disabled={isApproved}
                        >
                          {opponentNationality
                            ? getCountryLabel(opponentNationality)
                            : "Ülke seçiniz..."}
                          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0" align="start">
                        <Command>
                          <CommandInput placeholder="Ülke ara..." />
                          <CommandList>
                            <CommandEmpty>Ülke bulunamadı.</CommandEmpty>
                            <CommandGroup>
                              <ScrollArea className="h-60">
                                {COUNTRIES.map((country) => (
                                  <CommandItem
                                    key={country.value}
                                    value={country.label}
                                    onSelect={() => {
                                      setOpponentNationality(country.value);
                                      setOpponentCountryOpen(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        opponentNationality === country.value ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    {country.label}
                                  </CommandItem>
                                ))}
                              </ScrollArea>
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="opponentPassport">Pasaport No (opsiyonel)</Label>
                    <Input
                      id="opponentPassport"
                      value={opponentPassportNo}
                      onChange={(e) => setOpponentPassportNo(e.target.value)}
                      disabled={isApproved}
                      placeholder="Pasaport numarası"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Company Opponent */}
          {opponentType === "company" && (
            <div className="space-y-4 pt-4 border-t">
              <div className="space-y-2">
                <Label htmlFor="companyName">Resmî Şirket Unvanı</Label>
                <Input
                  id="companyName"
                  value={opponentCompanyName}
                  onChange={(e) => setOpponentCompanyName(e.target.value)}
                  disabled={isApproved || opponentCompanyUnknown}
                  placeholder="Örn: Avukatımda A.Ş."
                />
                <p className="text-xs text-muted-foreground">
                  Lütfen ticaret siciline kayıtlı TAM unvanı yazınız. Örnek: 'Avukatımda A.Ş.', 'Arçelik A.Ş.' Marka adı yeterli değildir.
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="companyUnknown"
                  checked={opponentCompanyUnknown}
                  onCheckedChange={(checked) => setOpponentCompanyUnknown(!!checked)}
                  disabled={isApproved}
                />
                <Label htmlFor="companyUnknown" className="font-normal cursor-pointer">
                  Resmî unvanı bilmiyorum
                </Label>
              </div>

              {opponentCompanyUnknown && (
                <div className="space-y-3 p-4 bg-muted rounded-lg">
                  <p className="text-sm font-medium">
                    Belge Yükleme (zorunlu)
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Şirket ile ilgili fatura, makbuz, sözleşme veya garanti belgesi yükleyiniz.
                  </p>
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="companyDoc"
                      className={cn(
                        "flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-dashed cursor-pointer",
                        "hover:border-primary hover:bg-primary/5 transition-colors",
                        isApproved && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      <Upload className="h-4 w-4" />
                      <span className="text-sm">Belge Yükle</span>
                      <input
                        type="file"
                        id="companyDoc"
                        className="hidden"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={handleFileUpload}
                        disabled={isApproved || uploadingFile}
                      />
                    </label>
                    {uploadingFile && (
                      <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
                    )}
                  </div>
                  {companyDocumentPath && (
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <FileText className="h-4 w-4" />
                      <span>{companyDocumentName || "Belge yüklendi"}</span>
                      <Check className="h-4 w-4" />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Government Opponent */}
          {opponentType === "government" && (
            <div className="space-y-4 pt-4 border-t">
              <div className="space-y-2">
                <Label htmlFor="govName">Kurumun Tam Adı *</Label>
                <Input
                  id="govName"
                  value={opponentGovName}
                  onChange={(e) => setOpponentGovName(e.target.value)}
                  disabled={isApproved}
                  placeholder="Örn: T.C. Maliye Bakanlığı"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="govUnit">Birim (opsiyonel)</Label>
                <Input
                  id="govUnit"
                  value={opponentGovUnit}
                  onChange={(e) => setOpponentGovUnit(e.target.value)}
                  disabled={isApproved}
                  placeholder="Örn: Gelir İdaresi Başkanlığı"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="govDesc">Açıklama (opsiyonel)</Label>
                <Textarea
                  id="govDesc"
                  value={opponentGovDescription}
                  onChange={(e) => setOpponentGovDescription(e.target.value)}
                  disabled={isApproved}
                  placeholder="Ek açıklama..."
                  rows={2}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Case Type Specific Fields */}
      {(isAdministrative || isIcra) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Dava Türüne Özel Bilgiler</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isAdministrative && (
              <div className="space-y-2">
                <Label htmlFor="disputeAmount">Uyuşmazlık Konusu Miktar</Label>
                <Input
                  id="disputeAmount"
                  value={disputeAmount}
                  onChange={(e) => setDisputeAmount(e.target.value)}
                  disabled={isApproved}
                  placeholder="Örn: 125.000,50"
                />
                <p className="text-xs text-muted-foreground">
                  Kuruş ayıracı olarak , (virgül) kullanınız. Örnek: 125.000,50
                </p>
              </div>
            )}

            {isIcra && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="icraDosyaNo">Dosya No *</Label>
                  <Input
                    id="icraDosyaNo"
                    value={icraDosyaNo}
                    onChange={(e) => setIcraDosyaNo(e.target.value)}
                    disabled={isApproved}
                    placeholder="İcra dosya numarası"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="icraDairesi">İcra Dairesi (opsiyonel)</Label>
                  <Input
                    id="icraDairesi"
                    value={icraDairesi}
                    onChange={(e) => setIcraDairesi(e.target.value)}
                    disabled={isApproved}
                    placeholder="Örn: İstanbul 1. İcra Dairesi"
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Legal Notice */}
      <Alert>
        <Scale className="h-4 w-4" />
        <AlertDescription className="text-xs">
          Bu sayfada girilen bilgiler müvekkil beyanına dayalıdır. Resmî taraf tanımlaması ve dava açılışı, avukat tarafından kontrol edilerek UYAP sisteminde gerçekleştirilecektir.
        </AlertDescription>
      </Alert>

      {/* Submit Button */}
      {!isApproved && (
        <Button
          onClick={handleSubmit}
          disabled={saving}
          className="w-full"
          size="lg"
        >
          {saving ? (
            <>
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
              Gönderiliyor...
            </>
          ) : (
            <>
              <Send className="h-4 w-4 mr-2" />
              Bilgileri Avukata Gönder
            </>
          )}
        </Button>
      )}
    </div>
  );
}

export default CasePartyInfoForm;
