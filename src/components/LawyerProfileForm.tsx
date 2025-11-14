import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Upload, FileText, Camera, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

interface LawyerProfileFormProps {
  onSave?: () => void;
}

export const LawyerProfileForm = ({ onSave }: LawyerProfileFormProps) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cvInputRef = useRef<HTMLInputElement>(null);
  
  const [loading, setLoading] = useState(false);
  const [selectedSpecializations, setSelectedSpecializations] = useState<string[]>([]);
  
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
    name: "",
    phone: "",
    email: user?.email || "",
    barAssociation: "",
    barRegistryNumber: "",
    location: "",
    experience: "",
    university: "",
    bio: "",
    profileImage: "",
    cvFile: "",
    isActive: true,
    price: "3500"
  });

  const handleInputChange = (field: string, value: any) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      toast({
        title: "Hata",
        description: "Dosya boyutu 5MB'dan küçük olmalıdır",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `profile-${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('lawyer-profiles')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('lawyer-profiles')
        .getPublicUrl(filePath);

      setProfileData(prev => ({
        ...prev,
        profileImage: urlData.publicUrl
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
      setLoading(false);
    }
  };

  const handleCVUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      toast({
        title: "Hata",
        description: "CV dosyası 10MB'dan küçük olmalıdır",
        variant: "destructive"
      });
      return;
    }

    if (!['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type)) {
      toast({
        title: "Hata",
        description: "Sadece PDF, DOC ve DOCX dosyaları kabul edilir",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `cv-${Date.now()}.${fileExt}`;
      const filePath = `cv-${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('lawyer-cvs')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      setProfileData(prev => ({
        ...prev,
        cvFile: filePath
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
      setLoading(false);
    }
  };

  const handleSave = async () => {
    // Validation
    if (!profileData.name || !profileData.phone || !profileData.barAssociation || 
        !profileData.barRegistryNumber || !profileData.experience || !profileData.location ||
        selectedSpecializations.length === 0) {
      toast({
        title: "Eksik Bilgi",
        description: "Lütfen tüm gerekli alanları doldurun",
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
      // Insert or update lawyer profile in the database
      const { error } = await supabase
        .from('lawyers')
        .insert({
          user_id: user?.id,
          name: profileData.name,
          phone: profileData.phone,
          specialization: selectedSpecializations.join(', '),
          experience: parseInt(profileData.experience) || 0,
          bar_association: profileData.barAssociation,
          bar_registry_number: profileData.barRegistryNumber,
          university: profileData.university,
          consultation_type: 'online',
          price: parseFloat(profileData.price) || 3500,
          location: profileData.location,
          bio: profileData.bio,
          profile_image: profileData.profileImage,
          cv_file: profileData.cvFile,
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
      
    } catch (error) {
      console.error('Error saving profile:', error);
      toast({
        title: "Hata!",
        description: "Profil bilgileri kaydedilirken bir hata oluştu. Lütfen tekrar deneyin.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Profile Image Section */}
      <Card>
        <CardHeader>
          <CardTitle>Profil Resmi</CardTitle>
          <CardDescription>Profil resminizi yükleyin veya güncelleyin</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <Avatar className="w-24 h-24 ring-4 ring-primary/20 hover:ring-primary/40 transition-all duration-300">
              <AvatarImage src={profileData.profileImage} alt="Profil resmi" />
              <AvatarFallback>
                <Camera className="w-8 h-8 text-muted-foreground" />
              </AvatarFallback>
            </Avatar>
            <div className="space-y-2">
              <Button 
                variant="outline" 
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
              >
                <Upload className="w-4 h-4 mr-2" />
                Resim Yükle
              </Button>
              <p className="text-sm text-muted-foreground">
                JPG, PNG veya GIF. Maksimum 5MB.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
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
              <Label htmlFor="name">Ad Soyad *</Label>
              <Input
                id="name"
                value={profileData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Örn: Av. Mehmet Demir"
              />
            </div>
            <div>
              <Label htmlFor="phone">Telefon *</Label>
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
              onChange={(e) => handleInputChange('email', e.target.value)}
              placeholder="Örn: mehmet.demir@email.com"
              disabled
            />
            <p className="text-sm text-muted-foreground mt-1">
              E-posta adresi değiştirilemez
            </p>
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
              <Label htmlFor="barAssociation">Baro *</Label>
              <Select value={profileData.barAssociation} onValueChange={(value) => handleInputChange('barAssociation', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Baro seçiniz" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="İstanbul Barosu">İstanbul Barosu</SelectItem>
                  <SelectItem value="Ankara Barosu">Ankara Barosu</SelectItem>
                  <SelectItem value="İzmir Barosu">İzmir Barosu</SelectItem>
                  <SelectItem value="Antalya Barosu">Antalya Barosu</SelectItem>
                  <SelectItem value="Bursa Barosu">Bursa Barosu</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="barRegistryNumber">Baro Sicil Numarası *</Label>
              <Input
                id="barRegistryNumber"
                value={profileData.barRegistryNumber}
                onChange={(e) => handleInputChange('barRegistryNumber', e.target.value)}
                placeholder="Örn: 12345"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="experience">Deneyim (Yıl) *</Label>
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
              <Label htmlFor="price">Danışmanlık Ücreti (TL) *</Label>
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

          <div>
            <Label htmlFor="location">İkamet Adresi *</Label>
            <Input
              id="location"
              value={profileData.location}
              onChange={(e) => handleInputChange('location', e.target.value)}
              placeholder="Örn: İstanbul, Beşiktaş"
            />
          </div>

          <div>
            <Label>Uzmanlık Alanları * (En fazla 4 alan seçebilirsiniz)</Label>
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
          <CardTitle>CV Yükleme</CardTitle>
          <CardDescription>Özgeçmişinizi PDF, DOC veya DOCX formatında yükleyin</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {profileData.cvFile && (
              <div className="flex items-center justify-between p-3 border rounded-lg bg-green-50 dark:bg-green-950/20">
                <div className="flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-medium">CV yüklenmiş</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleInputChange('cvFile', '')}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}
            
            <Button 
              variant="outline" 
              onClick={() => cvInputRef.current?.click()}
              disabled={loading}
              className="w-full"
            >
              <Upload className="w-4 h-4 mr-2" />
              {profileData.cvFile ? 'CV Değiştir' : 'CV Yükle'}
            </Button>
            
            <p className="text-sm text-muted-foreground">
              PDF, DOC veya DOCX formatında. Maksimum 10MB.
            </p>
            
            <input
              ref={cvInputRef}
              type="file"
              accept=".pdf,.doc,.docx"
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
          <CardDescription>Profilinizin aktif olup olmadığını belirleyin</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="isActive" className="text-base font-medium">
                Profil Aktif
              </Label>
              <p className="text-sm text-muted-foreground">
                Pasif profiller arama sonuçlarında görünmez
              </p>
            </div>
            <Switch
              id="isActive"
              checked={profileData.isActive}
              onCheckedChange={(value) => handleInputChange('isActive', value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end space-x-4">
        <Button variant="outline">
          İptal
        </Button>
        <Button onClick={handleSave} disabled={loading}>
          {loading ? 'Kaydediliyor...' : 'Kaydet'}
        </Button>
      </div>
    </div>
  );
};