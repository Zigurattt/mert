import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Upload, FileText, Camera, X, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { uploadImage, uploadDocument, deleteFile } from "@/utils/fileUpload";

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
  const [selectedSpecializations, setSelectedSpecializations] = useState<string[]>([]);
  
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

  const specializationAreas = [
    "Aile Hukuku", "Ceza Hukuku", "Ticaret Hukuku", "İş Hukuku", "İdare Hukuku",
    "Medeni Hukuk", "Borçlar Hukuku", "Eşya Hukuku", "Miras Hukuku", "Sözleşmeler Hukuku",
    "Sigorta Hukuku", "Bankacılık Hukuku", "Sermaye Piyasası Hukuku", "Fikri Mülkiyet Hukuku",
    "Patent ve Marka Hukuku", "Telif Hakları", "Rekabet Hukuku", "Tüketici Hukuku",
    "Gayrimenkul Hukuku", "İnşaat Hukuku", "Kira Hukuku", "Tapu ve Kadastro",
    "Vergi Hukuku", "Gümrük Hukuku", "Mali Hukuk", "Muhasebe ve Denetim Hukuku",
    "Çevre Hukuku", "Enerji Hukuku", "Madencilik Hukuku", "Orman Hukuku",
    "Denizcilik Hukuku", "Havacılık Hukuku", "Ulaştırma Hukuku", "Turizm Hukuku",
    "Sağlık Hukuku", "Tıp Hukuku", "İlaç ve Eczacılık Hukuku", "Biyomedikal Hukuk",
    "Bilişim Hukuku", "İnternet Hukuku", "Kişisel Verilerin Korunması", "Siber Güvenlik Hukuku",
    "Spor Hukuku", "Eğitim Hukuku", "Basın ve Yayın Hukuku", "Medya Hukuku",
    "İcra ve İflas Hukuku", "Arabuluculuk", "Tahkim", "Uyuşmazlık Çözümü",
    "Uluslararası Hukuk", "Avrupa Birliği Hukuku", "Yabancılar Hukuku", "Göç Hukuku",
    "İnsan Hakları Hukuku", "Anayasa Hukuku", "Seçim Hukuku", "Siyasi Partiler Hukuku",
    "Kooperatifçilik Hukuku", "Dernekler ve Vakıflar Hukuku", "Sosyal Güvenlik Hukuku",
    "Emeklilik Hukuku", "Özürlüler Hukuku", "Kadın Hakları", "Çocuk Hakları"
  ];

  const [profileData, setProfileData] = useState({
    name: user?.user_metadata?.name || "",
    phone: user?.user_metadata?.phone || "",
    email: user?.email || "",
    barAssociation: "",
    barRegistryNumber: "",
    location: "",
    experience: "",
    university: "",
    bio: "",
    profileImage: "",
    cvFile: "",
    cvFileName: "",
    isActive: true,
    price: "3500",
    consultationType: "online"
  });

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

  const handleInputChange = (field: string, value: any) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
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

    if (!profileData.experience || parseInt(profileData.experience) < 0) {
      toast({
        title: "Eksik Bilgi",
        description: "Deneyim yılı zorunludur",
        variant: "destructive"
      });
      return;
    }

    if (!profileData.location?.trim()) {
      toast({
        title: "Eksik Bilgi",
        description: "Konum alanı zorunludur",
        variant: "destructive"
      });
      return;
    }

    if (selectedSpecializations.length === 0) {
      toast({
        title: "Eksik Bilgi",
        description: "En az bir uzmanlık alanı seçmelisiniz",
        variant: "destructive"
      });
      return;
    }

    if (selectedSpecializations.length > 4) {
      toast({
        title: "Çok Fazla Uzmanlık",
        description: "En fazla 4 uzmanlık alanı seçebilirsiniz",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      // Insert lawyer profile in the database
      const { error } = await supabase
        .from('lawyers')
        .insert({
          user_id: user?.id,
          name: profileData.name.trim(),
          phone: profileData.phone.trim(),
          specialization: selectedSpecializations.join(', '),
          experience: parseInt(profileData.experience) || 0,
          bar_association: profileData.barAssociation,
          bar_registry_number: profileData.barRegistryNumber.trim(),
          university: profileData.university?.trim() || null,
          consultation_type: profileData.consultationType,
          price: parseFloat(profileData.price) || 3500,
          location: profileData.location.trim(),
          bio: profileData.bio?.trim() || null,
          profile_image: profileData.profileImage || null,
          cv_file: profileData.cvFile || null,
          is_active: profileData.isActive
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
              />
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
              <Label htmlFor="experience">Deneyim (Yıl) <span className="text-primary">*</span></Label>
              <Input
                id="experience"
                type="number"
                value={profileData.experience}
                onChange={(e) => handleInputChange('experience', e.target.value)}
                placeholder="Örn: 8"
                min="0"
                max="50"
              />
            </div>
            <div>
              <Label htmlFor="price">Danışmanlık Ücreti (TL) <span className="text-primary">*</span></Label>
              <Input
                id="price"
                type="number"
                value={profileData.price}
                onChange={(e) => {
                  const value = parseInt(e.target.value);
                  if (value >= 3500 || e.target.value === '') {
                    handleInputChange('price', e.target.value);
                  }
                }}
                placeholder="Minimum 3500 TL (TBB)"
                min="3500"
              />
              <p className="text-sm text-muted-foreground mt-1">
                TBB minimum ücreti: 3500 TL
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="location">Konum <span className="text-primary">*</span></Label>
              <Input
                id="location"
                value={profileData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                placeholder="Örn: İstanbul, Beşiktaş"
              />
            </div>
            <div>
              <Label htmlFor="consultationType">Danışmanlık Türü <span className="text-primary">*</span></Label>
              <Select value={profileData.consultationType} onValueChange={(value) => handleInputChange('consultationType', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Danışmanlık türü seçiniz" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="online">Online</SelectItem>
                  <SelectItem value="office">Ofiste</SelectItem>
                  <SelectItem value="hybrid">Online ve Ofiste</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>Uzmanlık Alanları <span className="text-primary">*</span> (En fazla 4 alan seçebilirsiniz)</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3 max-h-64 overflow-y-auto border rounded-lg p-4">
              {specializationAreas.map((area) => (
                <div key={area} className="flex items-center space-x-2">
                  <Checkbox
                    id={area}
                    checked={selectedSpecializations.includes(area)}
                    disabled={!selectedSpecializations.includes(area) && selectedSpecializations.length >= 4}
                    onCheckedChange={(checked) => {
                      if (checked && selectedSpecializations.length < 4) {
                        setSelectedSpecializations(prev => [...prev, area]);
                      } else if (!checked) {
                        setSelectedSpecializations(prev => prev.filter(item => item !== area));
                      }
                    }}
                  />
                  <Label 
                    htmlFor={area} 
                    className={`text-sm cursor-pointer hover:text-primary ${
                      !selectedSpecializations.includes(area) && selectedSpecializations.length >= 4 
                        ? 'opacity-50 cursor-not-allowed' 
                        : ''
                    }`}
                  >
                    {area}
                  </Label>
                </div>
              ))}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Seçilen alanlar ({selectedSpecializations.length}/4): {selectedSpecializations.join(", ") || "Henüz alan seçilmedi"}
            </p>
            {selectedSpecializations.length >= 4 && (
              <p className="text-sm text-amber-600 mt-1">
                ⚠️ Maksimum 4 uzmanlık alanı seçebilirsiniz
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="university">Mezun Olduğu Üniversite</Label>
            <Input
              id="university"
              value={profileData.university}
              onChange={(e) => handleInputChange('university', e.target.value)}
              placeholder="Örn: İstanbul Üniversitesi Hukuk Fakültesi"
            />
          </div>

          <div>
            <Label htmlFor="bio">Biyografi</Label>
            <Textarea
              id="bio"
              value={profileData.bio}
              onChange={(e) => handleInputChange('bio', e.target.value)}
              placeholder="Kendiniz hakkında kısa bilgi..."
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      {/* CV Upload */}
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
          disabled={loading || uploadingImage || uploadingCV}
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
