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
import { CopyButton } from "@/components/ui/copy-button";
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
  Clock,
  Loader2,
  Check,
  X,
  Smartphone,
  RefreshCw,
  ShieldCheck,
  ShieldOff
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";

import { TURKISH_PROVINCES, PROVINCE_LIST } from "@/constants/turkishLocations";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  location?: string;
  district?: string;
  bio?: string;
  profile_image?: string;
  bar_association?: string;
  bar_registry_number?: string;
  experience?: number;
  university?: string;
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
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  
  // Email verification state
  const [emailVerified, setEmailVerified] = useState(false);
  const [resendingVerification, setResendingVerification] = useState(false);
  
  // 2FA state
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [show2FADialog, setShow2FADialog] = useState(false);
  const [twoFactorLoading, setTwoFactorLoading] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [totpSecret, setTotpSecret] = useState<string | null>(null);
  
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
  
  // Password validation
  const validatePassword = (password: string) => {
    const minLength = password.length >= 8;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    return { minLength, hasUppercase, hasLowercase, hasNumber, hasSpecial };
  };

  const passwordValidation = validatePassword(passwordData.newPassword);
  const isPasswordValid = Object.values(passwordValidation).every(Boolean);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchUserProfile();
    checkEmailVerification();
    check2FAStatus();
  }, [user, navigate]);

  const checkEmailVerification = async () => {
    if (user) {
      // Check if email is confirmed
      setEmailVerified(user.email_confirmed_at !== null);
    }
  };

  const check2FAStatus = async () => {
    if (user) {
      // Check 2FA status from Supabase Auth
      const { data } = await supabase.auth.mfa.listFactors();
      if (data?.totp && data.totp.length > 0) {
        const verifiedFactor = data.totp.find(f => f.status === 'verified');
        setTwoFactorEnabled(!!verifiedFactor);
      }
    }
  };

  const handleResendVerification = async () => {
    setResendingVerification(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: user!.email!,
        options: {
          emailRedirectTo: `${window.location.origin}/profil`
        }
      });
      
      if (error) throw error;
      
      toast.success("Doğrulama e-postası gönderildi. Lütfen gelen kutunuzu kontrol edin.");
    } catch (error: any) {
      console.error("Error resending verification:", error);
      toast.error(error.message || "E-posta gönderilemedi");
    } finally {
      setResendingVerification(false);
    }
  };

  const handleEnable2FA = async () => {
    setTwoFactorLoading(true);
    try {
      // Enroll in TOTP MFA
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'Authenticator App'
      });
      
      if (error) throw error;
      
      if (data) {
        setQrCodeUrl(data.totp.qr_code);
        setTotpSecret(data.totp.secret);
        setShow2FADialog(true);
      }
    } catch (error: any) {
      console.error("Error enabling 2FA:", error);
      toast.error(error.message || "2FA etkinleştirilemedi");
    } finally {
      setTwoFactorLoading(false);
    }
  };

  const handleVerify2FA = async () => {
    if (verificationCode.length !== 6) {
      toast.error("Lütfen 6 haneli kodu girin");
      return;
    }

    setTwoFactorLoading(true);
    try {
      const { data: factors } = await supabase.auth.mfa.listFactors();
      const totpFactor = factors?.totp?.find(f => f.status === 'unverified');
      
      if (!totpFactor) {
        throw new Error("TOTP faktörü bulunamadı");
      }

      const { data: challengeData, error: challengeError } = await supabase.auth.mfa.challenge({
        factorId: totpFactor.id
      });
      
      if (challengeError) throw challengeError;

      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId: totpFactor.id,
        challengeId: challengeData.id,
        code: verificationCode
      });

      if (verifyError) throw verifyError;

      setTwoFactorEnabled(true);
      setShow2FADialog(false);
      setVerificationCode("");
      setQrCodeUrl(null);
      setTotpSecret(null);
      toast.success("İki faktörlü kimlik doğrulama etkinleştirildi!");
    } catch (error: any) {
      console.error("Error verifying 2FA:", error);
      toast.error(error.message || "Doğrulama başarısız");
    } finally {
      setTwoFactorLoading(false);
    }
  };

  const handleDisable2FA = async () => {
    setTwoFactorLoading(true);
    try {
      const { data: factors } = await supabase.auth.mfa.listFactors();
      const totpFactor = factors?.totp?.find(f => f.status === 'verified');
      
      if (totpFactor) {
        const { error } = await supabase.auth.mfa.unenroll({
          factorId: totpFactor.id
        });
        
        if (error) throw error;
      }

      setTwoFactorEnabled(false);
      toast.success("İki faktörlü kimlik doğrulama devre dışı bırakıldı");
    } catch (error: any) {
      console.error("Error disabling 2FA:", error);
      toast.error(error.message || "2FA devre dışı bırakılamadı");
    } finally {
      setTwoFactorLoading(false);
    }
  };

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

    if (!isPasswordValid) {
      toast.error("Şifre tüm gereksinimleri karşılamalıdır");
      return;
    }

    setPasswordLoading(true);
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
    } catch (error: any) {
      console.error("Error updating password:", error);
      toast.error(error.message || "Şifre güncellenirken hata oluştu");
    } finally {
      setPasswordLoading(false);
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
      <MeshGradientBackground className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Yükleniyor...</p>
        </div>
      </MeshGradientBackground>
    );
  }

  if (!profile) {
    return (
      <MeshGradientBackground className="min-h-screen">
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
      </MeshGradientBackground>
    );
  }

  return (
    <MeshGradientBackground className="min-h-screen">
      <Header />
      <div className="container mx-auto px-4 pt-20 pb-12">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6 text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 flex items-center justify-center gap-2">
              <User className="w-6 h-6 text-primary" />
              Profil & Ayarlar
            </h1>
            <p className="text-muted-foreground text-sm">
              Hesap bilgilerinizi yönetin ve ayarlarınızı düzenleyin
            </p>
          </div>

          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList data-tour="profile-info" className="grid w-full grid-cols-4">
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
                      <div className="flex items-center gap-2">
                        <Input
                          id="email"
                          value={profile.email}
                          disabled
                          className="bg-muted flex-1"
                        />
                        <CopyButton value={profile.email} tooltipText="E-postayı kopyala" />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        E-posta adresi değiştirilemez
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Telefon</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          id="phone"
                          value={profile.phone || ""}
                          onChange={(e) => setProfile(prev => prev ? {...prev, phone: e.target.value} : null)}
                          placeholder="+90 555 123 4567"
                          className="flex-1"
                        />
                        {profile.phone && <CopyButton value={profile.phone} tooltipText="Telefonu kopyala" />}
                      </div>
                    </div>

                    {userType === "lawyer" && (
                      <>
                        <div className="space-y-2">
                          <Label htmlFor="location">İl</Label>
                          <Select 
                            value={profile.location || ""} 
                            onValueChange={(value) => setProfile(prev => prev ? {...prev, location: value, district: ""} : null)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="İl seçin" />
                            </SelectTrigger>
                            <SelectContent>
                              {PROVINCE_LIST.map((province) => (
                                <SelectItem key={province} value={province}>{province}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {profile.location && TURKISH_PROVINCES[profile.location] && (
                          <div className="space-y-2">
                            <Label htmlFor="district">İlçe</Label>
                            <Select 
                              value={profile.district || ""} 
                              onValueChange={(value) => setProfile(prev => prev ? {...prev, district: value} : null)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="İlçe seçin" />
                              </SelectTrigger>
                              <SelectContent>
                                {TURKISH_PROVINCES[profile.location].map((district) => (
                                  <SelectItem key={district} value={district}>{district}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        )}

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
                          <div className="flex items-center gap-2">
                            <Input
                              id="bar_registry_number"
                              value={profile.bar_registry_number || ""}
                              disabled
                              className="bg-muted flex-1"
                            />
                            {profile.bar_registry_number && <CopyButton value={profile.bar_registry_number} tooltipText="Sicil numarasını kopyala" />}
                          </div>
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

            <TabsContent data-tour="profile-security" value="security" className="space-y-6">
              {/* Email Verification Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5" />
                    E-posta Doğrulama
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {emailVerified ? (
                        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                          <AlertCircle className="h-5 w-5 text-amber-600" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium">{profile?.email}</p>
                        <p className={`text-sm ${emailVerified ? 'text-green-600' : 'text-amber-600'}`}>
                          {emailVerified ? 'E-posta doğrulandı' : 'E-posta doğrulanmadı'}
                        </p>
                      </div>
                    </div>
                    {!emailVerified && (
                      <Button 
                        variant="outline" 
                        onClick={handleResendVerification}
                        disabled={resendingVerification}
                      >
                        {resendingVerification ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Gönderiliyor...
                          </>
                        ) : (
                          <>
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Tekrar Gönder
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Password Change Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lock className="h-5 w-5" />
                    Şifre Değiştir
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="new-password">Yeni Şifre</Label>
                    <div className="relative">
                      <Input
                        id="new-password"
                        type={showNewPassword ? "text" : "password"}
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData(prev => ({...prev, newPassword: e.target.value}))}
                        placeholder="Yeni şifrenizi girin"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                      >
                        {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                    
                    {/* Password requirements */}
                    {passwordData.newPassword && (
                      <div className="mt-2 space-y-1 text-sm">
                        <p className={`flex items-center gap-1 ${passwordValidation.minLength ? 'text-green-600' : 'text-muted-foreground'}`}>
                          {passwordValidation.minLength ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                          En az 8 karakter
                        </p>
                        <p className={`flex items-center gap-1 ${passwordValidation.hasUppercase ? 'text-green-600' : 'text-muted-foreground'}`}>
                          {passwordValidation.hasUppercase ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                          En az 1 büyük harf
                        </p>
                        <p className={`flex items-center gap-1 ${passwordValidation.hasLowercase ? 'text-green-600' : 'text-muted-foreground'}`}>
                          {passwordValidation.hasLowercase ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                          En az 1 küçük harf
                        </p>
                        <p className={`flex items-center gap-1 ${passwordValidation.hasNumber ? 'text-green-600' : 'text-muted-foreground'}`}>
                          {passwordValidation.hasNumber ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                          En az 1 rakam
                        </p>
                        <p className={`flex items-center gap-1 ${passwordValidation.hasSpecial ? 'text-green-600' : 'text-muted-foreground'}`}>
                          {passwordValidation.hasSpecial ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                          En az 1 özel karakter
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Yeni Şifre (Tekrar)</Label>
                    <Input
                      id="confirm-password"
                      type={showNewPassword ? "text" : "password"}
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData(prev => ({...prev, confirmPassword: e.target.value}))}
                      placeholder="Şifrenizi tekrar girin"
                    />
                    {passwordData.confirmPassword && passwordData.newPassword !== passwordData.confirmPassword && (
                      <p className="text-sm text-destructive">Şifreler eşleşmiyor</p>
                    )}
                  </div>

                  <Button 
                    onClick={handlePasswordChange}
                    disabled={passwordLoading || !isPasswordValid || passwordData.newPassword !== passwordData.confirmPassword}
                  >
                    {passwordLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Güncelleniyor...
                      </>
                    ) : (
                      'Şifreyi Güncelle'
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* 2FA Card */}
              <Card className={!twoFactorEnabled && userType === "lawyer" ? "border-amber-300 shadow-amber-100 shadow-md" : ""}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Smartphone className="h-5 w-5" />
                      İki Faktörlü Kimlik Doğrulama (2FA)
                    </CardTitle>
                    {userType === "lawyer" && (
                      <Badge className="bg-amber-100 text-amber-800 border-amber-300">
                        Avukatlar için Zorunlu
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {userType === "lawyer" && !twoFactorEnabled && (
                    <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2 text-sm text-amber-800">
                      <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                      <span>Avukat hesabınızda 2FA zorunludur. Dashboard'a erişmek için lütfen etkinleştirin.</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {twoFactorEnabled ? (
                        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                          <ShieldCheck className="h-5 w-5 text-green-600" />
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                          <ShieldOff className="h-5 w-5 text-muted-foreground" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium">
                          {twoFactorEnabled ? '2FA Etkin ✓' : '2FA Devre Dışı'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {twoFactorEnabled 
                            ? 'Hesabınız Authenticator uygulamasıyla korunuyor' 
                            : 'Google/Microsoft Authenticator ile koruma ekleyin'}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant={twoFactorEnabled ? "destructive" : "default"}
                      onClick={twoFactorEnabled ? handleDisable2FA : handleEnable2FA}
                      disabled={twoFactorLoading}
                    >
                      {twoFactorLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : twoFactorEnabled ? (
                        'Devre Dışı Bırak'
                      ) : (
                        'Etkinleştir'
                      )}
                    </Button>
                  </div>
                  
                  {!twoFactorEnabled && (
                    <div className="mt-4 p-4 bg-muted rounded-lg">
                      <h4 className="font-medium mb-2">Nasıl Çalışır?</h4>
                      <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                        <li>Google Authenticator veya benzer bir uygulama indirin</li>
                        <li>"Etkinleştir" butonuna tıklayın</li>
                        <li>QR kodunu uygulamayla tarayın</li>
                        <li>6 haneli doğrulama kodunu girin</li>
                      </ol>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Login Notifications */}
              <Card>
                <CardHeader>
                  <CardTitle>Giriş Güvenliği</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Giriş Bildirimleri</p>
                      <p className="text-sm text-muted-foreground">
                        Yeni cihazlardan giriş yapıldığında e-posta ile bildirim al
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </CardContent>
              </Card>

              {/* Danger Zone */}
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

      {/* 2FA Setup Dialog */}
      <Dialog open={show2FADialog} onOpenChange={setShow2FADialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              İki Faktörlü Kimlik Doğrulama Kurulumu
            </DialogTitle>
            <DialogDescription>
              Google Authenticator veya benzeri bir uygulama ile QR kodunu tarayın
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            {qrCodeUrl && (
              <div className="flex justify-center">
                <img 
                  src={qrCodeUrl} 
                  alt="2FA QR Code" 
                  className="w-48 h-48 border rounded-lg"
                />
              </div>
            )}
            
            {totpSecret && (
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">Manuel giriş kodu:</p>
                <code className="text-sm font-mono break-all">{totpSecret}</code>
              </div>
            )}
            
            <div className="space-y-2">
              <Label>Doğrulama Kodu</Label>
              <InputOTP 
                maxLength={6} 
                value={verificationCode}
                onChange={(value) => setVerificationCode(value)}
              >
                <InputOTPGroup className="w-full justify-center">
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
              <p className="text-xs text-muted-foreground text-center">
                Uygulamada görünen 6 haneli kodu girin
              </p>
            </div>
          </div>
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setShow2FADialog(false);
                setVerificationCode("");
                setQrCodeUrl(null);
                setTotpSecret(null);
              }}
            >
              İptal
            </Button>
            <Button
              onClick={handleVerify2FA}
              disabled={twoFactorLoading || verificationCode.length !== 6}
            >
              {twoFactorLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Doğrulanıyor...
                </>
              ) : (
                'Doğrula ve Etkinleştir'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MeshGradientBackground>
  );
};

export default ProfileSettings;