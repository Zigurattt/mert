import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Shield, 
  Bell, 
  Lock, 
  Eye,
  EyeOff,
  Upload,
  AlertCircle,
  CheckCircle,
  Clock
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SafeLegalBackground from "@/components/ui/safe-legal-background";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  location?: string;
  bio?: string;
  profile_image?: string;
  bar_association?: string;
  bar_registry_number?: string;
  experience?: number;
  university?: string;
  price?: number;
  specialization?: string;
  is_active?: boolean;
  approval_status?: string;
  registration_date?: string;
}

interface WorkingHours {
  start: string;
  end: string;
}

interface LawyerSettings {
  workingHours: WorkingHours;
  availableDays: string[];
  consultationTypes: string[];
  defaultMeetingDuration: number;
  bufferTime: number;
  autoAcceptAppointments: boolean;
}

const ProfileSettings = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userType, setUserType] = useState<"client" | "lawyer" | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    smsNotifications: false,
    appointmentReminders: true,
    marketingEmails: false
  });

  const [lawyerSettings, setLawyerSettings] = useState<LawyerSettings>({
    workingHours: {
      start: "09:00",
      end: "18:00"
    },
    availableDays: ["monday", "tuesday", "wednesday", "thursday", "friday"],
    consultationTypes: ["online", "office"],
    defaultMeetingDuration: 60,
    bufferTime: 15,
    autoAcceptAppointments: false
  });

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchUserProfile();
  }, [user, navigate]);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      
      // Check if user is a lawyer
      const { data: lawyerData } = await supabase
        .from("lawyers")
        .select("*")
        .eq("user_id", user!.id)
        .maybeSingle();

      if (lawyerData) {
        setUserType("lawyer");
        setProfile({
          id: lawyerData.id,
          name: lawyerData.name,
          email: user!.email!,
          phone: lawyerData.phone,
          location: lawyerData.location,
          bio: lawyerData.bio,
          profile_image: lawyerData.profile_image,
          bar_association: lawyerData.bar_association,
          bar_registry_number: lawyerData.bar_registry_number,
          experience: lawyerData.experience,
          university: lawyerData.university,
          price: lawyerData.price,
          specialization: lawyerData.specialization,
          is_active: lawyerData.is_active,
          approval_status: lawyerData.approval_status,
          registration_date: lawyerData.registration_date
        });
      } else {
        // Check if user is a client
        const { data: clientData } = await supabase
          .from("clients")
          .select("*")
          .eq("user_id", user!.id)
          .maybeSingle();

        if (clientData) {
          setUserType("client");
          setProfile({
            id: clientData.id,
            name: clientData.name,
            email: clientData.email,
            phone: clientData.phone
          });
        }
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast.error("Profil bilgileri yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async () => {
    if (!profile) return;
    
    try {
      setSaving(true);
      
      if (userType === "lawyer") {
        const { error } = await supabase
          .from("lawyers")
          .update({
            name: profile.name,
            phone: profile.phone,
            location: profile.location,
            bio: profile.bio,
            university: profile.university,
            price: profile.price,
            is_active: profile.is_active
          })
          .eq("user_id", user!.id);

        if (error) throw error;
      } else if (userType === "client") {
        const { error } = await supabase
          .from("clients")
          .update({
            name: profile.name,
            phone: profile.phone
          })
          .eq("user_id", user!.id);

        if (error) throw error;
      }

      toast.success("Profil bilgileri güncellendi");
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Güncelleme sırasında hata oluştu");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("Yeni şifreler eşleşmiyor");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error("Şifre en az 6 karakter olmalıdır");
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword
      });

      if (error) throw error;

      toast.success("Şifre başarıyla güncellendi");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });
    } catch (error) {
      console.error("Error updating password:", error);
      toast.error("Şifre güncellenirken hata oluştu");
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !profile) return;

    // File size check (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Dosya boyutu 5MB'dan küçük olmalıdır");
      return;
    }

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `profile-${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('lawyer-profiles')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('lawyer-profiles')
        .getPublicUrl(filePath);

      setProfile(prev => prev ? {
        ...prev,
        profile_image: urlData.publicUrl
      } : null);

      // Update in database
      if (userType === "lawyer") {
        await supabase
          .from("lawyers")
          .update({ profile_image: urlData.publicUrl })
          .eq("user_id", user!.id);
      }

      toast.success("Profil resmi güncellendi");
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error("Resim yüklenirken hata oluştu");
    }
  };

  const getApprovalStatusBadge = () => {
    if (!profile?.approval_status) return null;

    switch (profile.approval_status) {
      case "pending":
        return (
          <Badge variant="secondary" className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Onay Bekliyor
          </Badge>
        );
      case "approved":
        return (
          <Badge variant="secondary" className="flex items-center gap-1 bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3" />
            Onaylandı
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="destructive" className="flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            Reddedildi
          </Badge>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <SafeLegalBackground className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Yükleniyor...</p>
        </div>
      </SafeLegalBackground>
    );
  }

  if (!profile) {
    return (
      <SafeLegalBackground className="min-h-screen">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <Card>
            <CardContent className="p-6 text-center">
              <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Profil bilgileri bulunamadı</p>
              <Button onClick={() => navigate("/")} className="mt-4">
                Ana Sayfaya Dön
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </SafeLegalBackground>
    );
  }

  return (
    <SafeLegalBackground className="min-h-screen">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Profil & Ayarlar
            </h1>
            <p className="text-muted-foreground">
              Hesap bilgilerinizi yönetin ve ayarlarınızı düzenleyin
            </p>
          </div>

          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="profile">Profil Bilgileri</TabsTrigger>
              <TabsTrigger value="security">Güvenlik</TabsTrigger>
              <TabsTrigger value="notifications">Bildirimler</TabsTrigger>
              {userType === "lawyer" && (
                <TabsTrigger value="schedule">Çalışma Saatleri</TabsTrigger>
              )}
            </TabsList>

            <TabsContent value="profile" className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Profil Bilgileri</CardTitle>
                    {userType === "lawyer" && getApprovalStatusBadge()}
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Profile Image */}
                  <div className="flex items-center space-x-4">
                    <Avatar className="w-20 h-20">
                      <AvatarImage src={profile.profile_image} />
                      <AvatarFallback className="text-lg">
                        {profile.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    {userType === "lawyer" && (
                      <div>
                        <Label htmlFor="profile-image" className="cursor-pointer">
                          <Button variant="outline" size="sm" asChild>
                            <span>
                              <Upload className="w-4 h-4 mr-2" />
                              Resim Değiştir
                            </span>
                          </Button>
                        </Label>
                        <Input
                          id="profile-image"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleImageUpload}
                        />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">Ad Soyad</Label>
                      <Input
                        id="name"
                        value={profile.name}
                        onChange={(e) => setProfile(prev => prev ? {...prev, name: e.target.value} : null)}
                        disabled={userType === "lawyer" && profile.approval_status === "approved"}
                      />
                      {userType === "lawyer" && profile.approval_status === "approved" && (
                        <p className="text-xs text-muted-foreground">
                          Onaylanmış avukatlar isim değiştiremez
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">E-posta</Label>
                      <Input
                        id="email"
                        value={profile.email}
                        disabled
                        className="bg-muted"
                      />
                      <p className="text-xs text-muted-foreground">
                        E-posta adresi değiştirilemez
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Telefon</Label>
                      <Input
                        id="phone"
                        value={profile.phone || ""}
                        onChange={(e) => setProfile(prev => prev ? {...prev, phone: e.target.value} : null)}
                        placeholder="+90 555 123 4567"
                      />
                    </div>

                    {userType === "lawyer" && (
                      <>
                        <div className="space-y-2">
                          <Label htmlFor="location">Şehir</Label>
                          <Input
                            id="location"
                            value={profile.location || ""}
                            onChange={(e) => setProfile(prev => prev ? {...prev, location: e.target.value} : null)}
                            placeholder="İstanbul"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="bar_association">Baro</Label>
                          <Input
                            id="bar_association"
                            value={profile.bar_association || ""}
                            disabled
                            className="bg-muted"
                          />
                          <p className="text-xs text-muted-foreground">
                            Baro bilgisi değiştirilemez
                          </p>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="bar_registry_number">Baro Sicil No</Label>
                          <Input
                            id="bar_registry_number"
                            value={profile.bar_registry_number || ""}
                            disabled
                            className="bg-muted"
                          />
                          <p className="text-xs text-muted-foreground">
                            Baro sicil numarası değiştirilemez
                          </p>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="experience">Deneyim (Yıl)</Label>
                          <Input
                            id="experience"
                            type="number"
                            value={profile.experience || ""}
                            onChange={(e) => setProfile(prev => prev ? {...prev, experience: parseInt(e.target.value)} : null)}
                            min="0"
                            max="50"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="university">Üniversite</Label>
                          <Input
                            id="university"
                            value={profile.university || ""}
                            onChange={(e) => setProfile(prev => prev ? {...prev, university: e.target.value} : null)}
                            placeholder="İstanbul Üniversitesi Hukuk Fakültesi"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="price">Danışmanlık Ücreti (₺)</Label>
                          <Input
                            id="price"
                            type="number"
                            value={profile.price || ""}
                            onChange={(e) => setProfile(prev => prev ? {...prev, price: parseFloat(e.target.value)} : null)}
                            min="500"
                            step="100"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="specialization">Uzmanlık Alanı</Label>
                          <Input
                            id="specialization"
                            value={profile.specialization || ""}
                            disabled
                            className="bg-muted"
                          />
                          <p className="text-xs text-muted-foreground">
                            Uzmanlık alanı değiştirilemez
                          </p>
                        </div>
                      </>
                    )}
                  </div>

                  {userType === "lawyer" && (
                    <>
                      <Separator />
                      <div className="space-y-2">
                        <Label htmlFor="bio">Biyografi</Label>
                        <Textarea
                          id="bio"
                          value={profile.bio || ""}
                          onChange={(e) => setProfile(prev => prev ? {...prev, bio: e.target.value} : null)}
                          placeholder="Kendinizden bahsedin..."
                          rows={4}
                        />
                      </div>

                      <div className="flex items-center space-x-2">
                        <Switch
                          id="is_active"
                          checked={profile.is_active || false}
                          onCheckedChange={(checked) => setProfile(prev => prev ? {...prev, is_active: checked} : null)}
                        />
                        <Label htmlFor="is_active">Profil Aktif</Label>
                      </div>

                      {profile.registration_date && (
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          <span>Kayıt Tarihi: {new Date(profile.registration_date).toLocaleDateString('tr-TR')}</span>
                        </div>
                      )}
                    </>
                  )}

                  <div className="flex justify-end">
                    <Button onClick={handleProfileUpdate} disabled={saving}>
                      {saving ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="security" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Şifre Değiştir</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="new-password">Yeni Şifre</Label>
                    <div className="relative">
                      <Input
                        id="new-password"
                        type={showPassword ? "text" : "password"}
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData(prev => ({...prev, newPassword: e.target.value}))}
                        placeholder="En az 6 karakter"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Yeni Şifre (Tekrar)</Label>
                    <Input
                      id="confirm-password"
                      type={showPassword ? "text" : "password"}
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData(prev => ({...prev, confirmPassword: e.target.value}))}
                      placeholder="Şifrenizi tekrar girin"
                    />
                  </div>

                  <Button onClick={handlePasswordChange}>
                    Şifreyi Güncelle
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Hesap Güvenliği</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">İki Faktörlü Kimlik Doğrulama</p>
                      <p className="text-sm text-muted-foreground">
                        Hesabınızı ekstra güvenlik katmanıyla koruyun
                      </p>
                    </div>
                    <Switch />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Giriş Bildirimleri</p>
                      <p className="text-sm text-muted-foreground">
                        Yeni cihazlardan giriş yapıldığında bildirim al
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-destructive">Tehlikeli Bölge</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Hesabı Sil</p>
                      <p className="text-sm text-muted-foreground">
                        Hesabınızı kalıcı olarak silin. Bu işlem geri alınamaz.
                      </p>
                    </div>
                    <Button variant="destructive">
                      Hesabı Sil
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Bildirim Ayarları</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">E-posta Bildirimleri</p>
                      <p className="text-sm text-muted-foreground">
                        Önemli güncellemeler ve duyurular
                      </p>
                    </div>
                    <Switch
                      checked={notifications.emailNotifications}
                      onCheckedChange={(checked) => setNotifications(prev => ({...prev, emailNotifications: checked}))}
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">SMS Bildirimleri</p>
                      <p className="text-sm text-muted-foreground">
                        Acil durumlar ve randevu hatırlatmaları
                      </p>
                    </div>
                    <Switch
                      checked={notifications.smsNotifications}
                      onCheckedChange={(checked) => setNotifications(prev => ({...prev, smsNotifications: checked}))}
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Randevu Hatırlatmaları</p>
                      <p className="text-sm text-muted-foreground">
                        Yaklaşan randevularınız için hatırlatma
                      </p>
                    </div>
                    <Switch
                      checked={notifications.appointmentReminders}
                      onCheckedChange={(checked) => setNotifications(prev => ({...prev, appointmentReminders: checked}))}
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Pazarlama E-postaları</p>
                      <p className="text-sm text-muted-foreground">
                        Yeni özellikler ve promosyonlar hakkında bilgi
                      </p>
                    </div>
                    <Switch
                      checked={notifications.marketingEmails}
                      onCheckedChange={(checked) => setNotifications(prev => ({...prev, marketingEmails: checked}))}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {userType === "lawyer" && (
              <TabsContent value="schedule" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Çalışma Saatleri</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="start-time">Başlangıç Saati</Label>
                        <Select
                          value={lawyerSettings.workingHours.start}
                          onValueChange={(value) => setLawyerSettings(prev => ({
                            ...prev,
                            workingHours: { ...prev.workingHours, start: value }
                          }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Array.from({ length: 24 }, (_, i) => {
                              const hour = i.toString().padStart(2, '0');
                              return (
                                <SelectItem key={hour} value={`${hour}:00`}>
                                  {hour}:00
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="end-time">Bitiş Saati</Label>
                        <Select
                          value={lawyerSettings.workingHours.end}
                          onValueChange={(value) => setLawyerSettings(prev => ({
                            ...prev,
                            workingHours: { ...prev.workingHours, end: value }
                          }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Array.from({ length: 24 }, (_, i) => {
                              const hour = i.toString().padStart(2, '0');
                              return (
                                <SelectItem key={hour} value={`${hour}:00`}>
                                  {hour}:00
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <Label>Çalışma Günleri</Label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { key: "monday", label: "Pazartesi" },
                          { key: "tuesday", label: "Salı" },
                          { key: "wednesday", label: "Çarşamba" },
                          { key: "thursday", label: "Perşembe" },
                          { key: "friday", label: "Cuma" },
                          { key: "saturday", label: "Cumartesi" },
                          { key: "sunday", label: "Pazar" }
                        ].map(day => (
                          <div key={day.key} className="flex items-center space-x-2">
                            <Switch
                              id={day.key}
                              checked={lawyerSettings.availableDays.includes(day.key)}
                              onCheckedChange={(checked) => {
                                setLawyerSettings(prev => ({
                                  ...prev,
                                  availableDays: checked
                                    ? [...prev.availableDays, day.key]
                                    : prev.availableDays.filter(d => d !== day.key)
                                }));
                              }}
                            />
                            <Label htmlFor={day.key}>{day.label}</Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="meeting-duration">Varsayılan Randevu Süresi (dakika)</Label>
                        <Select
                          value={lawyerSettings.defaultMeetingDuration.toString()}
                          onValueChange={(value) => setLawyerSettings(prev => ({
                            ...prev,
                            defaultMeetingDuration: parseInt(value)
                          }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="30">30 dakika</SelectItem>
                            <SelectItem value="45">45 dakika</SelectItem>
                            <SelectItem value="60">60 dakika</SelectItem>
                            <SelectItem value="90">90 dakika</SelectItem>
                            <SelectItem value="120">120 dakika</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="buffer-time">Randevular Arası Süre (dakika)</Label>
                        <Select
                          value={lawyerSettings.bufferTime.toString()}
                          onValueChange={(value) => setLawyerSettings(prev => ({
                            ...prev,
                            bufferTime: parseInt(value)
                          }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="0">0 dakika</SelectItem>
                            <SelectItem value="10">10 dakika</SelectItem>
                            <SelectItem value="15">15 dakika</SelectItem>
                            <SelectItem value="30">30 dakika</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-base font-medium">Otomatik Randevu Onayı</Label>
                        <p className="text-sm text-muted-foreground">
                          Randevu talepleri otomatik olarak onaylansın
                        </p>
                      </div>
                      <Switch
                        checked={lawyerSettings.autoAcceptAppointments}
                        onCheckedChange={(checked) => setLawyerSettings(prev => ({
                          ...prev,
                          autoAcceptAppointments: checked
                        }))}
                      />
                    </div>

                    <div className="pt-4">
                      <Button 
                        onClick={async () => {
                          try {
                            const { error } = await supabase
                              .from("lawyer_schedule_settings")
                              .upsert({
                                lawyer_id: profile!.id,
                                working_hours: lawyerSettings.workingHours as any,
                                available_days: lawyerSettings.availableDays,
                                consultation_types: lawyerSettings.consultationTypes,
                                default_meeting_duration: lawyerSettings.defaultMeetingDuration,
                                buffer_time: lawyerSettings.bufferTime,
                                auto_accept_appointments: lawyerSettings.autoAcceptAppointments
                              });
                            
                            if (error) throw error;
                            toast.success("Çalışma saatleri kaydedildi");
                          } catch (error) {
                            console.error("Error saving schedule:", error);
                            toast.error("Çalışma saatleri kaydedilirken hata oluştu");
                          }
                        }}
                      >
                        Çalışma Saatlerini Kaydet
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            )}
          </Tabs>

          <div className="mt-8 flex justify-center">
            <Button
              variant="outline"
              onClick={() => {
                signOut();
                navigate("/");
              }}
              className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
            >
              Çıkış Yap
            </Button>
          </div>
        </div>
      </div>
      <Footer />
    </SafeLegalBackground>
  );
};

export default ProfileSettings;