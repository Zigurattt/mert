import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Navigate } from "react-router-dom";
import { Eye, EyeOff, UserPlus, LogIn, X, Mail, Loader2, ArrowLeft, Check } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { signInSchema, signUpSchema } from "@/lib/validations/auth";
import type { ZodError } from "zod";
import { supabase } from "@/integrations/supabase/client";

const Auth = () => {
  const { user, signIn, signUp, signInWithGoogle } = useAuth();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState("signin");
  const [redirectPath, setRedirectPath] = useState<string | null>(null);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  
  const [signInData, setSignInData] = useState({
    email: "",
    password: ""
  });
  
  const [signUpData, setSignUpData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    userType: "client", // client or lawyer
    phone: "",
    specializations: [] as string[],
    barAssociation: "",
    barRegistrationDate: "",
    experience: ""
  });

  const specializations = [
    "Ceza Hukuku",
    "Medeni Hukuk", 
    "Ticaret Hukuku",
    "İş Hukuku",
    "Aile Hukuku",
    "Miras Hukuku",
    "Gayrimenkul Hukuku",
    "İdare Hukuku",
    "Vergi Hukuku",
    "İcra İflas Hukuku",
    "Sigorta Hukuku",
    "Ulaştırma Hukuku",
    "Enerji Hukuku",
    "Çevre Hukuku",
    "Sağlık Hukuku",
    "Spor Hukuku",
    "Telif Hukuku",
    "Patent Hukuku",
    "Marka Hukuku",
    "Rekabet Hukuku"
  ];

  const turkishBars = [
    "Adana Barosu",
    "Adıyaman Barosu", 
    "Afyonkarahisar Barosu",
    "Ağrı Barosu",
    "Amasya Barosu",
    "Ankara Barosu",
    "Antalya Barosu",
    "Artvin Barosu",
    "Aydın Barosu",
    "Balıkesir Barosu",
    "Bilecik Barosu",
    "Bingöl Barosu",
    "Bitlis Barosu",
    "Bolu Barosu",
    "Burdur Barosu",
    "Bursa Barosu",
    "Çanakkale Barosu",
    "Çankırı Barosu",
    "Çorum Barosu",
    "Denizli Barosu",
    "Diyarbakır Barosu",
    "Edirne Barosu",
    "Elazığ Barosu",
    "Erzincan Barosu",
    "Erzurum Barosu",
    "Eskişehir Barosu",
    "Gaziantep Barosu",
    "Giresun Barosu",
    "Gümüşhane Barosu",
    "Hakkari Barosu",
    "Hatay Barosu",
    "Isparta Barosu",
    "Mersin Barosu",
    "İstanbul Barosu",
    "İzmir Barosu",
    "Kars Barosu",
    "Kastamonu Barosu",
    "Kayseri Barosu",
    "Kırklareli Barosu",
    "Kırşehir Barosu",
    "Kocaeli Barosu",
    "Konya Barosu",
    "Kütahya Barosu",
    "Malatya Barosu",
    "Manisa Barosu",
    "Kahramanmaraş Barosu",
    "Mardin Barosu",
    "Muğla Barosu",
    "Muş Barosu",
    "Nevşehir Barosu",
    "Niğde Barosu",
    "Ordu Barosu",
    "Rize Barosu",
    "Sakarya Barosu",
    "Samsun Barosu",
    "Siirt Barosu",
    "Sinop Barosu",
    "Sivas Barosu",
    "Tekirdağ Barosu",
    "Tokat Barosu",
    "Trabzon Barosu",
    "Tunceli Barosu",
    "Şanlıurfa Barosu",
    "Uşak Barosu",
    "Van Barosu",
    "Yozgat Barosu",
    "Zonguldak Barosu",
    "Aksaray Barosu",
    "Bayburt Barosu",
    "Karaman Barosu",
    "Kırıkkale Barosu",
    "Batman Barosu",
    "Şırnak Barosu",
    "Bartın Barosu",
    "Ardahan Barosu",
    "Iğdır Barosu",
    "Yalova Barosu",
    "Karabük Barosu",
    "Kilis Barosu",
    "Osmaniye Barosu",
    "Düzce Barosu"
  ];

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
    setLoading(true);

    try {
      // Validate input with Zod
      const validatedData = signInSchema.parse(signInData);
      
      const { error } = await signIn(validatedData.email, validatedData.password);
      
      if (error) {
        let errorMessage = "Giriş yapılamadı. Lütfen bilgilerinizi kontrol edin.";
        
        if (error.message === "Invalid login credentials") {
          errorMessage = "E-posta veya şifre hatalı";
        } else if (error.message?.includes("Email not confirmed")) {
          errorMessage = "E-posta adresiniz henüz onaylanmamış. Lütfen e-postanızı kontrol edin ve onay linkine tıklayın.";
        }
        
        toast({
          title: "Giriş Hatası",
          description: errorMessage,
          variant: "destructive"
        });
      } else {
        toast({
          title: "Başarılı",
          description: "Giriş yapıldı"
        });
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
        ...(validatedData.userType === "lawyer" && {
          specialization: validatedData.specializations?.join(", "),
          bar_association: validatedData.barAssociation,
          bar_registration_date: validatedData.barRegistrationDate,
          experience: validatedData.experience
        })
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
        <div className="container mx-auto px-4 py-8 flex-1">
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

                    <Button type="submit" className="w-full" disabled={loading}>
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
                        <div>
                          <Label>Uzmanlık Alanları (En fazla 4 adet seçebilirsiniz)</Label>
                          <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto border rounded-md p-3">
                            {specializations.map((spec) => (
                              <div key={spec} className="flex items-center space-x-2">
                                <Checkbox
                                  id={`spec-${spec}`}
                                  checked={signUpData.specializations.includes(spec)}
                                  disabled={!signUpData.specializations.includes(spec) && signUpData.specializations.length >= 4}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      if (signUpData.specializations.length < 4) {
                                        setSignUpData({
                                          ...signUpData,
                                          specializations: [...signUpData.specializations, spec]
                                        });
                                      }
                                    } else {
                                      setSignUpData({
                                        ...signUpData,
                                        specializations: signUpData.specializations.filter(s => s !== spec)
                                      });
                                    }
                                  }}
                                />
                                <Label 
                                  htmlFor={`spec-${spec}`} 
                                  className="text-sm cursor-pointer"
                                >
                                  {spec}
                                </Label>
                              </div>
                            ))}
                          </div>
                          {signUpData.specializations.length > 0 && (
                            <div className="mt-2">
                              <Label className="text-sm text-muted-foreground">Seçilen alanlar:</Label>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {signUpData.specializations.map((spec) => (
                                  <span
                                    key={spec}
                                    className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-md text-xs"
                                  >
                                    {spec}
                                    <X
                                      className="w-3 h-3 cursor-pointer hover:text-destructive"
                                      onClick={() => {
                                        setSignUpData({
                                          ...signUpData,
                                          specializations: signUpData.specializations.filter(s => s !== spec)
                                        });
                                      }}
                                    />
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        
                        <div>
                          <Label htmlFor="barAssociation">Baro</Label>
                          <Select value={signUpData.barAssociation} onValueChange={(value) => setSignUpData({...signUpData, barAssociation: value})}>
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
                          <Label htmlFor="barRegistrationDate">Baroya Kayıt Tarihi</Label>
                          <Input
                            id="barRegistrationDate"
                            type="date"
                            value={signUpData.barRegistrationDate}
                            onChange={(e) => {
                              const newDate = e.target.value;
                              setSignUpData({...signUpData, barRegistrationDate: newDate});
                              
                              // Automatically calculate experience years
                              if (newDate) {
                                const registrationDate = new Date(newDate);
                                const currentDate = new Date();
                                const yearsDiff = currentDate.getFullYear() - registrationDate.getFullYear();
                                const monthsDiff = currentDate.getMonth() - registrationDate.getMonth();
                                
                                // Adjust if current month/day is before registration month/day
                                let experienceYears = yearsDiff;
                                if (monthsDiff < 0 || (monthsDiff === 0 && currentDate.getDate() < registrationDate.getDate())) {
                                  experienceYears--;
                                }
                                
                                // Ensure experience is not negative
                                experienceYears = Math.max(0, experienceYears);
                                
                                setSignUpData(prev => ({...prev, experience: experienceYears.toString()}));
                              }
                            }}
                            required
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="experience">Deneyim (Yıl) - Otomatik Hesaplanır</Label>
                          <Input
                            id="experience"
                            type="number"
                            value={signUpData.experience}
                            onChange={(e) => setSignUpData({...signUpData, experience: e.target.value})}
                            placeholder="Baroya kayıt tarihinden otomatik hesaplanır"
                            min="0"
                            max="50"
                            readOnly={!!signUpData.barRegistrationDate}
                            className={signUpData.barRegistrationDate ? "bg-muted" : ""}
                            required
                          />
                          {signUpData.barRegistrationDate && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Baroya kayıt tarihine göre otomatik hesaplandı
                            </p>
                          )}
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
              <div className="w-16 h-16 bg-green-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                <Check className="w-8 h-8 text-green-600" />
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