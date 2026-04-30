import { useState, useRef, useEffect, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, FileText, Camera, X, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { uploadImage, uploadDocument, deleteFile } from "@/utils/fileUpload";
import { TURKISH_PROVINCES, PROVINCE_LIST } from "@/constants/turkishLocations";
import { TURKISH_LAW_FACULTIES, getBarEntryYears } from "@/constants/turkishLawFaculties";
import LawyerWorkModeAddress, { type AddressData } from "@/components/LawyerWorkModeAddress";
import LawyerFirmFields, { type FirmData } from "@/components/lawyer/LawyerFirmFields";
import { validateLawyerText, COMPLIANCE_NOTICE } from "@/lib/compliance/advertisingBan";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ShieldAlert } from "lucide-react";

const BIO_MAX_LENGTH = 500;

interface LawyerProfileFormProps {
  onSave?: () => void;
}

export const LawyerProfileForm = ({ onSave }: LawyerProfileFormProps) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cvInputRef = useRef<HTMLInputElement>(null);
  
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingCV, setUploadingCV] = useState(false);
  
  // Tüm Türkiye baroları listesi
  const turkishBars = [
    "Adana Barosu", "Adıyaman Barosu", "Afyonkarahisar Barosu", "Ağrı Barosu", "Aksaray Barosu",
    "Amasya Barosu", "Ankara Barosu", "Antalya Barosu", "Ardahan Barosu", "Artvin Barosu",
    "Aydın Barosu", "Balıkesir Barosu", "Bartın Barosu", "Batman Barosu", "Bayburt Barosu",
    "Bilecik Barosu", "Bingöl Barosu", "Bitlis Barosu", "Bolu Barosu", "Burdur Barosu",
    "Bursa Barosu", "Çanakkale Barosu", "Çankırı Barosu", "Çorum Barosu", "Denizli Barosu",
    "Diyarbakır Barosu", "Düzce Barosu", "Edirne Barosu", "Elazığ Barosu", "Erzincan Barosu",
    "Erzurum Barosu", "Eskişehir Barosu", "Gaziantep Barosu", "Giresun Barosu", "Gümüşhane Barosu",
    "Hakkari Barosu", "Hatay Barosu", "Iğdır Barosu", "Isparta Barosu", "İstanbul Barosu",
    "İzmir Barosu", "Kahramanmaraş Barosu", "Karabük Barosu", "Karaman Barosu", "Kars Barosu",
    "Kastamonu Barosu", "Kayseri Barosu", "Kilis Barosu", "Kırıkkale Barosu", "Kırklareli Barosu",
    "Kırşehir Barosu", "Kocaeli Barosu", "Konya Barosu", "Kütahya Barosu", "Malatya Barosu",
    "Manisa Barosu", "Mardin Barosu", "Mersin Barosu", "Muğla Barosu", "Muş Barosu",
    "Nevşehir Barosu", "Niğde Barosu", "Ordu Barosu", "Osmaniye Barosu", "Rize Barosu",
    "Sakarya Barosu", "Samsun Barosu", "Siirt Barosu", "Sinop Barosu", "Sivas Barosu",
    "Şanlıurfa Barosu", "Şırnak Barosu", "Tekirdağ Barosu", "Tokat Barosu", "Trabzon Barosu",
    "Tunceli Barosu", "Uşak Barosu", "Van Barosu", "Yalova Barosu", "Yozgat Barosu", "Zonguldak Barosu"
  ];

  const [profileData, setProfileData] = useState({
    name: user?.user_metadata?.name || "",
    phone: user?.user_metadata?.phone || "",
    email: user?.email || "",
    barAssociation: "",
    barRegistryNumber: "",
    province: "",
    district: "",
    barEntryYear: "",
    university: "",
    customUniversity: "",
    bio: "",
    profileImage: "",
    cvFile: "",
    cvFileName: "",
    isActive: true
  });

  // Work mode and address state
  const [addressData, setAddressData] = useState<AddressData>({
    workMode: 'hybrid',
    addressCity: '',
    addressDistrict: '',
    addressNeighborhood: '',
    addressStreet: '',
    addressRoad: '',
    buildingNo: '',
    apartmentNo: '',
    addressFull: '',
    officeLat: null,
    officeLng: null,
  });
  const [addressValid, setAddressValid] = useState(true);

  const [firmData, setFirmData] = useState<FirmData>({
    firm_name: null,
    firm_role: null,
    firm_address: null,
    firm_website: null,
  });
  const handleFirmChange = useCallback((d: FirmData) => setFirmData(d), []);

  const handleAddressChange = useCallback((data: AddressData) => {
    setAddressData(data);
  }, []);

  const handleAddressValidation = useCallback((isValid: boolean) => {
    setAddressValid(isValid);
  }, []);

  const barEntryYears = getBarEntryYears();
  const districts = profileData.province ? TURKISH_PROVINCES[profileData.province] || [] : [];

  // Load user metadata on mount
  useEffect(() => {
    if (user) {
      setProfileData(prev => ({
        ...prev,
        name: user.user_metadata?.name || prev.name,
        phone: user.user_metadata?.phone || prev.phone,
        email: user.email || prev.email
      }));
    }
  }, [user]);

  const [bioComplianceError, setBioComplianceError] = useState<string | null>(null);
  const [nameComplianceError, setNameComplianceError] = useState<string | null>(null);

  const handleInputChange = (field: string, value: any) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));

    // TBB Reklam Yasağı uyumluluk kontrolü
    if (field === "bio") {
      const limited = (value as string).slice(0, BIO_MAX_LENGTH);
      if (limited !== value) {
        setProfileData(prev => ({ ...prev, bio: limited }));
      }
      const result = validateLawyerText(limited);
      setBioComplianceError(result.ok ? null : result.reason || "Yasaklı ifade tespit edildi.");
    } else if (field === "name") {
      const result = validateLawyerText(value as string);
      setNameComplianceError(result.ok ? null : result.reason || "Yasaklı ifade tespit edildi.");
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    setUploadingImage(true);
    try {
      // Use user ID as prefix for unique file naming
      const result = await uploadImage(file, 'lawyer-profiles', `lawyer-${user.id}`);
      
      if (!result.success) {
        toast({
          title: "Hata",
          description: result.error || "Profil resmi yüklenirken hata oluştu",
          variant: "destructive"
        });
        return;
      }

      setProfileData(prev => ({
        ...prev,
        profileImage: result.url || ""
      }));

      toast({
        title: "Başarılı",
        description: "Profil resmi yüklendi"
      });
    } catch (error) {
      toast({
        title: "Hata",
        description: "Profil resmi yüklenirken hata oluştu",
        variant: "destructive"
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCVUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    setUploadingCV(true);
    try {
      // Use user ID as prefix for unique file naming
      const result = await uploadDocument(file, 'lawyer-cvs', `lawyer-${user.id}`);
      
      if (!result.success) {
        toast({
          title: "Hata",
          description: result.error || "CV yüklenirken hata oluştu",
          variant: "destructive"
        });
        return;
      }

      setProfileData(prev => ({
        ...prev,
        cvFile: result.path || "",
        cvFileName: file.name
      }));

      toast({
        title: "Başarılı",
        description: "CV dosyası yüklendi"
      });
    } catch (error) {
      toast({
        title: "Hata",
        description: "CV yüklenirken hata oluştu",
        variant: "destructive"
      });
    } finally {
      setUploadingCV(false);
    }
  };

  const handleRemoveCV = async () => {
    if (!profileData.cvFile) return;
    
    try {
      await deleteFile(profileData.cvFile, 'lawyer-cvs');
      setProfileData(prev => ({
        ...prev,
        cvFile: "",
        cvFileName: ""
      }));
      toast({
        title: "Başarılı",
        description: "CV silindi"
      });
    } catch (error) {
      toast({
        title: "Hata",
        description: "CV silinirken hata oluştu",
        variant: "destructive"
      });
    }
  };

  const handleSave = async () => {
    // TBB Reklam Yasağı uyumluluk kontrolü (son savunma)
    const bioCheck = validateLawyerText(profileData.bio || "");
    const nameCheck = validateLawyerText(profileData.name || "");
    if (!bioCheck.ok || !nameCheck.ok) {
      toast({
        title: "Reklam Yasağı İhlali",
        description: (bioCheck.reason || nameCheck.reason) ?? "Profilinizde yasaklı ifade var.",
        variant: "destructive",
      });
      return;
    }

    // Validation
    if (!profileData.name?.trim()) {
      toast({
        title: "Eksik Bilgi",
        description: "Ad Soyad alanı zorunludur",
        variant: "destructive"
      });
      return;
    }

    if (!profileData.phone?.trim()) {
      toast({
        title: "Eksik Bilgi",
        description: "Telefon alanı zorunludur",
        variant: "destructive"
      });
      return;
    }

    if (!profileData.barAssociation) {
      toast({
        title: "Eksik Bilgi",
        description: "Baro seçimi zorunludur",
        variant: "destructive"
      });
      return;
    }

    if (!profileData.barRegistryNumber?.trim()) {
      toast({
        title: "Eksik Bilgi",
        description: "Baro Sicil Numarası zorunludur",
        variant: "destructive"
      });
      return;
    }

    if (!profileData.barEntryYear) {
      toast({
        title: "Eksik Bilgi",
        description: "Baro giriş yılı zorunludur",
        variant: "destructive"
      });
      return;
    }

    if (!profileData.province || !profileData.district) {
      toast({
        title: "Eksik Bilgi",
        description: "İl ve ilçe seçimi zorunludur",
        variant: "destructive"
      });
      return;
    }

    // Validate address if work mode requires it
    if (addressData.workMode !== 'online' && !addressValid) {
      toast({
        title: "Eksik Bilgi",
        description: "Ofis adresi bilgileri eksik. Lütfen tüm zorunlu alanları doldurun.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      // Calculate experience from bar entry year
      const currentYear = new Date().getFullYear();
      const experience = currentYear - parseInt(profileData.barEntryYear);
      
      // Get university - use custom if "Diğer" selected
      const universityValue = profileData.university === "Diğer" 
        ? profileData.customUniversity?.trim() 
        : profileData.university;

      // Determine consultation type based on work mode
      const consultationType = addressData.workMode === 'online' 
        ? 'Online Görüşme' 
        : addressData.workMode === 'office' 
          ? 'Yalnızca Ofiste' 
          : 'Her İkisi';
      
      // Insert lawyer profile in the database
      const { error } = await supabase
        .from('lawyers')
        .insert({
          user_id: user?.id,
          name: profileData.name.trim(),
          phone: profileData.phone.trim(),
          specialization: 'Genel', // Default value, actual specializations come from services
          experience: experience,
          bar_association: profileData.barAssociation,
          bar_registry_number: profileData.barRegistryNumber.trim(),
          university: universityValue || null,
          consultation_type: consultationType,
          price: 3500, // Default TBB minimum
          location: `${profileData.province}, ${profileData.district}`,
          bio: profileData.bio?.trim() || null,
          profile_image: profileData.profileImage || null,
          cv_file: profileData.cvFile || null,
          is_active: profileData.isActive,
          // Work mode and address fields
          work_mode: addressData.workMode,
          address_city: addressData.workMode !== 'online' ? addressData.addressCity : null,
          address_district: addressData.workMode !== 'online' ? addressData.addressDistrict : null,
          address_neighborhood: addressData.workMode !== 'online' ? addressData.addressNeighborhood : null,
          address_street: addressData.workMode !== 'online' ? addressData.addressStreet : null,
          address_road: addressData.workMode !== 'online' ? addressData.addressRoad : null,
          building_no: addressData.workMode !== 'online' ? addressData.buildingNo : null,
          apartment_no: addressData.workMode !== 'online' ? addressData.apartmentNo : null,
          address_full: addressData.workMode !== 'online' ? addressData.addressFull : null,
          office_lat: addressData.workMode !== 'online' ? addressData.officeLat : null,
          office_lng: addressData.workMode !== 'online' ? addressData.officeLng : null,
          // Optional law firm fields
          firm_name: firmData.firm_name,
          firm_role: firmData.firm_role,
          firm_address: firmData.firm_address,
          firm_website: firmData.firm_website,
        });

      if (error) {
        throw error;
      }
      
      toast({
        title: "Başarılı!",
        description: "Profil bilgileriniz başarıyla kaydedildi. Avukat panelinize yönlendiriliyorsunuz...",
        variant: "default",
      });

      // Redirect to dashboard after successful save
      setTimeout(() => {
        if (onSave) {
          onSave();
        }
      }, 1500);
      
    } catch (error: any) {
      console.error('Error saving profile:', error);
      toast({
        title: "Hata!",
        description: error.message || "Profil bilgileri kaydedilirken bir hata oluştu. Lütfen tekrar deneyin.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Information */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-semibold text-foreground">Avukat Profil Tamamlama</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Avukat olarak hizmet verebilmek için lütfen aşağıdaki bilgileri eksiksiz doldurun. 
                <span className="text-primary font-medium"> * </span> ile işaretli alanlar zorunludur.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Image Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="w-5 h-5" />
            Profil Resmi
          </CardTitle>
          <CardDescription>Profil resminizi yükleyin (Müvekkillerin sizi tanıması için önemlidir)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <Avatar className="w-24 h-24 ring-4 ring-primary/20 hover:ring-primary/40 transition-all duration-300">
              <AvatarImage src={profileData.profileImage} alt="Profil resmi" />
              <AvatarFallback className="bg-muted">
                <Camera className="w-8 h-8 text-muted-foreground" />
              </AvatarFallback>
            </Avatar>
            <div className="space-y-2">
              <Button 
                variant="outline" 
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImage}
              >
                {uploadingImage ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Yükleniyor...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Resim Yükle
                  </>
                )}
              </Button>
              <p className="text-sm text-muted-foreground">
                JPG, PNG veya WEBP. Maksimum 5MB.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle>Kişisel Bilgiler</CardTitle>
          <CardDescription>Temel kişisel bilgilerinizi düzenleyin</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Ad Soyad <span className="text-primary">*</span></Label>
              <Input
                id="name"
                value={profileData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Örn: Av. Mehmet Demir"
                aria-invalid={!!nameComplianceError}
              />
              {nameComplianceError && (
                <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3" /> {nameComplianceError}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="phone">Telefon <span className="text-primary">*</span></Label>
              <Input
                id="phone"
                value={profileData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="Örn: +90 532 123 45 67"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="email">E-posta</Label>
            <Input
              id="email"
              type="email"
              value={profileData.email}
              disabled
              className="bg-muted"
            />
            <p className="text-sm text-muted-foreground mt-1">
              E-posta adresi değiştirilemez
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Bar Information - REQUIRED */}
      <Card className="border-primary/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="text-primary">⚖️</span>
            Baro Bilgileri
            <span className="text-sm font-normal text-primary">(Zorunlu)</span>
          </CardTitle>
          <CardDescription>Baro kaydınız ile ilgili bilgileri girin</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="barAssociation">Baro <span className="text-primary">*</span></Label>
              <Select value={profileData.barAssociation} onValueChange={(value) => handleInputChange('barAssociation', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Baro seçiniz" />
                </SelectTrigger>
                <SelectContent className="max-h-60">
                  {turkishBars.map((bar) => (
                    <SelectItem key={bar} value={bar}>{bar}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="barRegistryNumber">Baro Sicil Numarası <span className="text-primary">*</span></Label>
              <Input
                id="barRegistryNumber"
                value={profileData.barRegistryNumber}
                onChange={(e) => handleInputChange('barRegistryNumber', e.target.value)}
                placeholder="Örn: 12345"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Professional Information */}
      <Card>
        <CardHeader>
          <CardTitle>Mesleki Bilgiler</CardTitle>
          <CardDescription>Avukatlık mesleğinizle ilgili bilgileri düzenleyin</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="barEntryYear">Baro Giriş Yılı <span className="text-primary">*</span></Label>
              <Select value={profileData.barEntryYear} onValueChange={(value) => handleInputChange('barEntryYear', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Yıl seçiniz" />
                </SelectTrigger>
                <SelectContent className="max-h-60">
                  {barEntryYears.map((year) => (
                    <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="province">İl <span className="text-primary">*</span></Label>
              <Select 
                value={profileData.province} 
                onValueChange={(value) => {
                  handleInputChange('province', value);
                  handleInputChange('district', ''); // Reset district when province changes
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="İl seçiniz" />
                </SelectTrigger>
                <SelectContent className="max-h-60">
                  {PROVINCE_LIST.map((province) => (
                    <SelectItem key={province} value={province}>{province}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="district">İlçe <span className="text-primary">*</span></Label>
              <Select 
                value={profileData.district} 
                onValueChange={(value) => handleInputChange('district', value)}
                disabled={!profileData.province}
              >
                <SelectTrigger>
                  <SelectValue placeholder={profileData.province ? "İlçe seçiniz" : "Önce il seçiniz"} />
                </SelectTrigger>
                <SelectContent className="max-h-60">
                  {districts.map((district) => (
                    <SelectItem key={district} value={district}>{district}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="university">Mezun Olduğu Üniversite</Label>
            <Select value={profileData.university} onValueChange={(value) => handleInputChange('university', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Üniversite seçiniz" />
              </SelectTrigger>
              <SelectContent className="max-h-60">
                {TURKISH_LAW_FACULTIES.map((faculty) => (
                  <SelectItem key={faculty} value={faculty}>{faculty}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {profileData.university === "Diğer" && (
            <div>
              <Label htmlFor="customUniversity">Üniversite Adı</Label>
              <Input
                id="customUniversity"
                value={profileData.customUniversity}
                onChange={(e) => handleInputChange('customUniversity', e.target.value)}
                placeholder="Üniversite ve fakülte adını yazınız"
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="bio">Biyografi</Label>
            <Alert className="border-primary/30 bg-primary/5">
              <ShieldAlert className="h-4 w-4 text-primary" />
              <AlertDescription className="text-xs leading-relaxed">
                {COMPLIANCE_NOTICE}
              </AlertDescription>
            </Alert>
            <Textarea
              id="bio"
              value={profileData.bio}
              onChange={(e) => handleInputChange('bio', e.target.value)}
              placeholder="Mesleki eğitiminiz, çalıştığınız hukuk dalları ve uzmanlık alanlarınız..."
              rows={4}
              maxLength={BIO_MAX_LENGTH}
              aria-invalid={!!bioComplianceError}
            />
            <div className="flex items-center justify-between text-xs">
              {bioComplianceError ? (
                <span className="text-destructive flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3" /> {bioComplianceError}
                </span>
              ) : <span />}
              <span className="text-muted-foreground">
                {(profileData.bio || "").length}/{BIO_MAX_LENGTH}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Work Mode & Office Address */}
      <LawyerWorkModeAddress
        initialData={addressData}
        onChange={handleAddressChange}
        onValidation={handleAddressValidation}
      />

      {/* Optional law firm */}
      <LawyerFirmFields onChange={handleFirmChange} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            CV / Özgeçmiş Yükleme
          </CardTitle>
          <CardDescription>Özgeçmişinizi PDF, DOC veya DOCX formatında yükleyin (Opsiyonel)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {profileData.cvFile ? (
              <div className="flex items-center justify-between p-4 border rounded-lg bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900">
                <div className="flex items-center space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <div>
                    <span className="text-sm font-medium text-green-800 dark:text-green-200">CV yüklendi</span>
                    {profileData.cvFileName && (
                      <p className="text-xs text-green-600 dark:text-green-400">{profileData.cvFileName}</p>
                    )}
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={handleRemoveCV}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div 
                className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-colors"
                onClick={() => cvInputRef.current?.click()}
              >
                {uploadingCV ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="w-8 h-8 text-primary animate-spin" />
                    <span className="text-sm text-muted-foreground">Yükleniyor...</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <FileText className="w-8 h-8 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      CV yüklemek için tıklayın
                    </span>
                    <span className="text-xs text-muted-foreground">
                      PDF, DOC, DOCX - Maksimum 10MB
                    </span>
                  </div>
                )}
              </div>
            )}
            <input
              ref={cvInputRef}
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleCVUpload}
              className="hidden"
            />
          </div>
        </CardContent>
      </Card>

      {/* Profile Status */}
      <Card>
        <CardHeader>
          <CardTitle>Profil Durumu</CardTitle>
          <CardDescription>Profilinizin görünürlüğünü ayarlayın</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="isActive">Profil Aktif</Label>
              <p className="text-sm text-muted-foreground">
                Profiliniz arama sonuçlarında görünsün mü?
              </p>
            </div>
            <Switch
              id="isActive"
              checked={profileData.isActive}
              onCheckedChange={(checked) => handleInputChange('isActive', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end gap-4">
        <Button
          size="lg"
          onClick={handleSave}
          disabled={loading || uploadingImage || uploadingCV || !!bioComplianceError || !!nameComplianceError}
          className="min-w-[200px]"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Kaydediliyor...
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Profili Kaydet ve Devam Et
            </>
          )}
        </Button>
      </div>
    </div>
  );
};
