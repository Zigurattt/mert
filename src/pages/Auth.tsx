import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Navigate } from "react-router-dom";
import { Eye, EyeOff, UserPlus, LogIn, X, Mail, Loader2, ArrowLeft, Check, ShieldAlert, Clock } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { signInSchema, signUpSchema } from "@/lib/validations/auth";
import type { ZodError } from "zod";
import { PROVINCE_LIST, TURKISH_PROVINCES } from "@/constants/turkishLocations";
import { supabase } from "@/integrations/supabase/client";
import { checkBruteForceProtection, recordFailedLogin, clearFailedLogins } from "@/lib/security/twoFactorAuth";
import { captureReferralFromUrl, getStoredReferralToken } from "@/lib/pairing/referral";

const MAX_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

const Auth = () => {
  const { user, signIn, signUp, signInWithGoogle } = useAuth();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || "signin");
  const [redirectPath, setRedirectPath] = useState<string | null>(null);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  // Brute-force state
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<Date | null>(null);
  const [lockCountdown, setLockCountdown] = useState(0);
  const lockTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [signInData, setSignInData] = useState({
    email: "",
    password: ""
  });
  
  const [signUpData, setSignUpData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    userType: "client",
    phone: "",
    province: "",
    district: ""
  });

  const availableDistricts = signUpData.province ? TURKISH_PROVINCES[signUpData.province] || [] : [];

  // Pairing referral token (?ref=...) — capture once on mount; consumed
  // automatically after the user lands on ClientDashboard.
  const [referralToken, setReferralToken] = useState<string | null>(null);
  useEffect(() => {
    const captured = captureReferralFromUrl() ?? getStoredReferralToken();
    if (captured) {
      setReferralToken(captured);
      // Force user onto signup tab to make the intent obvious.
      if (!searchParams.get('tab')) setActiveTab("signup");
    }
  }, [searchParams]);

  // Countdown timer when account is locked
  useEffect(() => {
    if (!lockedUntil) return;
    const update = () => {
      const remaining = Math.ceil((lockedUntil.getTime() - Date.now()) / 1000);
      if (remaining <= 0) {
        setLockedUntil(null);
        setFailedAttempts(0);
        setLockCountdown(0);
        if (lockTimerRef.current) clearInterval(lockTimerRef.current);
      } else {
        setLockCountdown(remaining);
      }
    };
    update();
    lockTimerRef.current = setInterval(update, 1000);
    return () => { if (lockTimerRef.current) clearInterval(lockTimerRef.current); };
  }, [lockedUntil]);


  const [checkingRole, setCheckingRole] = useState(false);

  // Check user role and set redirect path
  useEffect(() => {
    const checkUserRole = async () => {
      if (!user) {
        setRedirectPath(null);
        setCheckingRole(false);
        return;
      }

      setCheckingRole(true);

      try {
        // Check if user is admin
        const { data: adminData } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .eq('role', 'admin')
          .maybeSingle();

        if (adminData) {
          setRedirectPath('/admin-dashboard');
          setCheckingRole(false);
          return;
        }

        // First check user_type from metadata - this determines the intended role
        const userType = user.user_metadata?.user_type;

        if (userType === 'lawyer') {
          // User registered as lawyer - redirect to lawyer dashboard
          // They may need to complete their profile there
          setRedirectPath('/avukat-dashboard');
          setCheckingRole(false);
          return;
        }

        // Check if user is a client or create client profile
        if (userType === 'client' || !userType) {
          const { data: clientData } = await supabase
            .from('clients')
            .select('id')
            .eq('user_id', user.id)
            .maybeSingle();

          if (clientData) {
            setRedirectPath('/musvekkil-dashboard');
            setCheckingRole(false);
            return;
          }

          // Create client profile if it doesn't exist
          const userName = user.user_metadata?.name || user.email?.split('@')[0] || 'Müvekkil';
          const { error: createError } = await supabase
            .from('clients')
            .insert({
              user_id: user.id,
              name: userName,
              email: user.email || '',
              phone: user.user_metadata?.phone || null
            });

          if (!createError) {
            setRedirectPath('/musvekkil-dashboard');
            setCheckingRole(false);
            return;
          }
        }

        // Default redirect if no role found - go to home
        setRedirectPath('/');
        setCheckingRole(false);
      } catch (error) {
        console.error('Error checking user role');
        setRedirectPath('/');
        setCheckingRole(false);
      }
    };

    checkUserRole();
  }, [user]);

  // Redirect if already authenticated and role check complete
  if (user && redirectPath && !checkingRole) {
    return <Navigate to={redirectPath} replace />;
  }

  // Show loading while checking role
  if (user && checkingRole) {
    return (
      <MeshGradientBackground className="min-h-screen">
        <div className="min-h-screen bg-transparent flex flex-col items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Yönlendiriliyor...</p>
        </div>
      </MeshGradientBackground>
    );
  }

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();

    // ── Brute-force check ────────────────────────────────────────────
    if (lockedUntil && lockedUntil > new Date()) {
      toast({
        title: "Hesap Kilitli",
        description: `Çok fazla başarısız deneme. ${Math.ceil(lockCountdown / 60)} dakika ${lockCountdown % 60} saniye sonra tekrar deneyin.`,
        variant: "destructive",
      });
      return;
    }

    if (signInData.email) {
      const bruteCheck = await checkBruteForceProtection(signInData.email);
      if (!bruteCheck.allowed) {
        const blockedUntil = bruteCheck.blockedUntil || new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000);
        setLockedUntil(blockedUntil);
        toast({
          title: "🔒 Hesap Geçici Olarak Kilitlendi",
          description: `${MAX_ATTEMPTS} başarısız deneme sonrası hesabınız ${LOCKOUT_MINUTES} dakika kilitlendi.`,
          variant: "destructive",
        });
        return;
      }
    }
    // ─────────────────────────────────────────────────────────────────

    setLoading(true);

    try {
      // Validate input with Zod
      const validatedData = signInSchema.parse(signInData);
      
      const { error } = await signIn(validatedData.email, validatedData.password);
      
      if (error) {
        // Record failed attempt
        await recordFailedLogin(validatedData.email);
        const newAttempts = failedAttempts + 1;
        setFailedAttempts(newAttempts);

        if (newAttempts >= MAX_ATTEMPTS) {
          const lockUntil = new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000);
          setLockedUntil(lockUntil);
          toast({
            title: "🔒 Hesap Kilitlendi",
            description: `${MAX_ATTEMPTS} başarısız deneme sonrası hesabınız ${LOCKOUT_MINUTES} dakika kilitlendi.`,
            variant: "destructive",
          });
        } else {
          let errorMessage = "Giriş yapılamadı. Lütfen bilgilerinizi kontrol edin.";
          if (error.message === "Invalid login credentials") {
            errorMessage = `E-posta veya şifre hatalı. (${newAttempts}/${MAX_ATTEMPTS} deneme)`;
          } else if (error.message?.includes("Email not confirmed")) {
            errorMessage = "E-posta adresiniz henüz onaylanmamış.";
          }
          toast({
            title: "Giriş Hatası",
            description: errorMessage,
            variant: "destructive",
          });
        }
      } else {
        // Clear failed attempts on success
        await clearFailedLogins(validatedData.email);
        setFailedAttempts(0);
        setLockedUntil(null);
        toast({
          title: "Başarılı",
          description: "Giriş yapıldı",
        });
      }
    } catch (error) {
      if ((error as any)?.issues) {
        // Zod validation error
        const zodError = error as ZodError;
        toast({
          title: "Doğrulama Hatası",
          description: zodError.issues[0]?.message || "Lütfen bilgilerinizi kontrol edin",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Hata",
          description: "Bir hata oluştu",
          variant: "destructive"
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate input with Zod
      const validatedData = signUpSchema.parse(signUpData);
      
      const userData = {
        name: validatedData.name,
        user_type: validatedData.userType,
        phone: validatedData.phone,
        province: signUpData.province,
        district: signUpData.district
      };

      const { error } = await signUp(validatedData.email, validatedData.password, userData);
      
      if (error) {
        if (error.message?.includes("already registered") || error.message?.includes("User already registered")) {
          toast({
            title: "Kayıt Hatası",
            description: "Bu e-posta adresi zaten kayıtlı",
            variant: "destructive"
          });
        } else {
          toast({
            title: "Kayıt Hatası",
            description: "Kayıt yapılamadı. Lütfen bilgilerinizi kontrol edin.",
            variant: "destructive"
          });
        }
      } else {
        toast({
          title: "Başarılı",
          description: "Kayıt işlemi tamamlandı. E-postanızı kontrol edin.",
        });
        setActiveTab("signin");
      }
    } catch (error) {
      if ((error as any)?.issues) {
        // Zod validation error
        const zodError = error as ZodError;
        toast({
          title: "Doğrulama Hatası",
          description: zodError.issues[0]?.message || "Lütfen bilgilerinizi kontrol edin",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Hata",
          description: "Bir hata oluştu",
          variant: "destructive"
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const { error } = await signInWithGoogle();
      if (error) {
        toast({
          title: "Google Giriş Hatası",
          description: error.message,
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Hata",
        description: "Google ile giriş yapılamadı",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(resetEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        toast({
          title: "Şifre Sıfırlama Hatası",
          description: error.message,
          variant: "destructive",
        });
      } else {
        setResetSent(true);
        toast({
          title: "E-posta Gönderildi",
          description: "Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.",
        });
      }
    } catch (error) {
      toast({
        title: "Hata",
        description: "Şifre sıfırlama işlemi başarısız",
        variant: "destructive",
      });
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <MeshGradientBackground className="min-h-screen">
      <div className="min-h-screen bg-transparent flex flex-col">
        <Header />
        <div className="container mx-auto px-4 pt-24 pb-8 flex-1">
          <div className="max-w-md mx-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Giriş Yap</TabsTrigger>
              <TabsTrigger value="signup">Kayıt Ol</TabsTrigger>
            </TabsList>

            <TabsContent value="signin" className="mt-6">
              <Card>
                <CardHeader className="text-center">
                  <div className="w-12 h-12 bg-primary rounded-lg mx-auto mb-4 flex items-center justify-center">
                    <LogIn className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <CardTitle className="text-2xl">Giriş Yap</CardTitle>
                  <CardDescription>
                    Hesabınıza giriş yapın
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSignIn} className="space-y-4">
                    <div>
                      <Label htmlFor="signin-email">E-posta</Label>
                      <Input
                        id="signin-email"
                        type="email"
                        value={signInData.email}
                        onChange={(e) => setSignInData({...signInData, email: e.target.value})}
                        placeholder="ornek@email.com"
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="signin-password">Şifre</Label>
                      <div className="relative">
                        <Input
                          id="signin-password"
                          type={showPassword ? "text" : "password"}
                          value={signInData.password}
                          onChange={(e) => setSignInData({...signInData, password: e.target.value})}
                          placeholder="••••••••"
                          required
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

                    <div className="flex justify-end">
                      <Button
                        type="button"
                        variant="link"
                        className="px-0 text-sm text-muted-foreground hover:text-primary"
                        onClick={() => {
                          setShowForgotPassword(true);
                          setResetEmail(signInData.email);
                        }}
                      >
                        Şifremi Unuttum
                      </Button>
                    </div>

                    {/* Brute-force lockout banner */}
                    {lockedUntil && lockedUntil > new Date() && (
                      <div className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-3">
                        <ShieldAlert className="h-5 w-5 text-destructive mt-0.5 shrink-0" />
                        <div>
                          <p className="text-sm font-semibold text-destructive">Hesap Geçici Olarak Kilitlendi</p>
                          <p className="text-xs text-destructive/80 mt-0.5 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {Math.floor(lockCountdown / 60)}:{String(lockCountdown % 60).padStart(2, '0')} sonra tekrar deneyebilirsiniz
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Remaining attempts warning */}
                    {failedAttempts > 0 && failedAttempts < MAX_ATTEMPTS && !lockedUntil && (
                      <div className="flex items-start gap-3 rounded-lg border border-yellow-500/40 bg-yellow-500/10 p-3">
                        <ShieldAlert className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5 shrink-0" />
                        <p className="text-xs text-yellow-700 dark:text-yellow-300">
                          <strong>{MAX_ATTEMPTS - failedAttempts} deneme hakkınız</strong> kaldı. {MAX_ATTEMPTS} yanlış denemede hesabınız {LOCKOUT_MINUTES} dakika kilitlenecek.
                        </p>
                      </div>
                    )}

                    <Button type="submit" className="w-full" disabled={loading || (!!lockedUntil && lockedUntil > new Date())}>
                      {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
                    </Button>


                    
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">
                          veya
                        </span>
                      </div>
                    </div>
                    
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={handleGoogleSignIn}
                      disabled={loading}
                    >
                      <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                        <path
                          fill="currentColor"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="currentColor"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="currentColor"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                          fill="currentColor"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                      </svg>
                      Google ile Giriş Yap
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="signup" className="mt-6">
              <Card>
                <CardHeader className="text-center">
                  <div className="w-12 h-12 bg-primary rounded-lg mx-auto mb-4 flex items-center justify-center">
                    <UserPlus className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <CardTitle className="text-2xl">Kayıt Ol</CardTitle>
                  <CardDescription>
                    Yeni hesap oluşturun
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {referralToken && (
                    <div className="mb-4 rounded-xl border border-bordo/30 bg-bordo/5 p-3 text-xs text-foreground">
                      <div className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-bordo" />
                        <span className="font-medium">Avukat davet bağlantısı algılandı</span>
                      </div>
                      <p className="mt-1 text-muted-foreground">
                        Müvekkil olarak kaydolduğunuzda avukatınız panelinize otomatik tanımlanacak.
                      </p>
                    </div>
                  )}
                  <form onSubmit={handleSignUp} className="space-y-4">
                    <div>
                      <Label htmlFor="userType">Hesap Türü</Label>
                      <Select value={signUpData.userType} onValueChange={(value) => setSignUpData({...signUpData, userType: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Hesap türünüz" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="client">Müvekkil</SelectItem>
                          <SelectItem value="lawyer">Avukat</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="signup-name">Ad Soyad</Label>
                      <Input
                        id="signup-name"
                        value={signUpData.name}
                        onChange={(e) => setSignUpData({...signUpData, name: e.target.value})}
                        placeholder="Adınız ve soyadınız"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="signup-email">E-posta</Label>
                      <Input
                        id="signup-email"
                        type="email"
                        value={signUpData.email}
                        onChange={(e) => setSignUpData({...signUpData, email: e.target.value})}
                        placeholder="ornek@email.com"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="signup-phone">Telefon</Label>
                      <Input
                        id="signup-phone"
                        value={signUpData.phone}
                        onChange={(e) => setSignUpData({...signUpData, phone: e.target.value})}
                        placeholder="+90 5XX XXX XX XX"
                        required
                      />
                    </div>

                    {signUpData.userType === "lawyer" && (
                      <>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="province">İl *</Label>
                            <Select 
                              value={signUpData.province} 
                              onValueChange={(value) => setSignUpData({...signUpData, province: value, district: ""})}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="İl seçin" />
                              </SelectTrigger>
                              <SelectContent className="max-h-[300px]">
                                {PROVINCE_LIST.map((province) => (
                                  <SelectItem key={province} value={province}>
                                    {province}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="district">İlçe *</Label>
                            <Select 
                              value={signUpData.district} 
                              onValueChange={(value) => setSignUpData({...signUpData, district: value})}
                              disabled={!signUpData.province}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="İlçe seçin" />
                              </SelectTrigger>
                              <SelectContent className="max-h-[300px]">
                                {availableDistricts.map((district) => (
                                  <SelectItem key={district} value={district}>
                                    {district}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="p-4 bg-muted/50 rounded-lg border border-border">
                          <p className="text-sm text-muted-foreground text-center">
                            📋 Baro bilgileri, uzmanlık alanları, hizmetler ve CV bilgilerinizi 
                            <span className="font-medium text-foreground"> kayıt olduktan sonra </span>
                            avukat profil tamamlama ekranında doldurabilirsiniz.
                          </p>
                        </div>
                      </>
                    )}

                    <div>
                      <Label htmlFor="signup-password">Şifre</Label>
                      <Input
                        id="signup-password"
                        type="password"
                        value={signUpData.password}
                        onChange={(e) => setSignUpData({...signUpData, password: e.target.value})}
                        placeholder="En az 6 karakter"
                        required
                        minLength={6}
                      />
                    </div>

                    <div>
                      <Label htmlFor="confirm-password">Şifre Tekrar</Label>
                      <Input
                        id="confirm-password"
                        type="password"
                        value={signUpData.confirmPassword}
                        onChange={(e) => setSignUpData({...signUpData, confirmPassword: e.target.value})}
                        placeholder="Şifrenizi tekrar girin"
                        required
                      />
                    </div>

                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Kayıt yapılıyor..." : "Kayıt Ol"}
                    </Button>
                    
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">
                          veya
                        </span>
                      </div>
                    </div>
                    
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={handleGoogleSignIn}
                      disabled={loading}
                    >
                      <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                        <path
                          fill="currentColor"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="currentColor"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="currentColor"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                          fill="currentColor"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                      </svg>
                      Google ile Kayıt Ol
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
          </div>
        </div>
        <Footer />
      </div>

      {/* Forgot Password Dialog */}
      <Dialog open={showForgotPassword} onOpenChange={(open) => {
        setShowForgotPassword(open);
        if (!open) {
          setResetSent(false);
          setResetEmail("");
        }
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Şifremi Unuttum
            </DialogTitle>
            <DialogDescription>
              Kayıtlı e-posta adresinizi girin, size şifre sıfırlama bağlantısı gönderelim.
            </DialogDescription>
          </DialogHeader>
          
          {resetSent ? (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full mx-auto mb-4 flex items-center justify-center">
                <Check className="w-8 h-8 text-primary" />
              </div>

              <h3 className="font-semibold text-lg mb-2">E-posta Gönderildi!</h3>
              <p className="text-muted-foreground text-sm">
                Şifre sıfırlama bağlantısı <strong>{resetEmail}</strong> adresine gönderildi.
                Lütfen gelen kutunuzu kontrol edin.
              </p>
              <Button 
                className="mt-4" 
                onClick={() => {
                  setShowForgotPassword(false);
                  setResetSent(false);
                }}
              >
                Tamam
              </Button>
            </div>
          ) : (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <Label htmlFor="reset-email">E-posta Adresi</Label>
                <Input
                  id="reset-email"
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="ornek@email.com"
                  required
                />
              </div>
              <div className="flex gap-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowForgotPassword(false)}
                  className="flex-1"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Geri
                </Button>
                <Button type="submit" className="flex-1" disabled={resetLoading}>
                  {resetLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Gönderiliyor...
                    </>
                  ) : (
                    'Bağlantı Gönder'
                  )}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </MeshGradientBackground>
  );
};

export default Auth;