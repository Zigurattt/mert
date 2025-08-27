import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Navigate } from "react-router-dom";
import { Eye, EyeOff, UserPlus, LogIn, X } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const Auth = () => {
  const { user, signIn, signUp } = useAuth();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState("signin");
  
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

  // Redirect if already authenticated
  if (user) {
    return <Navigate to="/avukat-dashboard" replace />;
  }

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await signIn(signInData.email, signInData.password);
      
      if (error) {
        toast({
          title: "Giriş Hatası",
          description: error.message === "Invalid login credentials" 
            ? "E-posta veya şifre hatalı" 
            : error.message,
          variant: "destructive"
        });
      } else {
        toast({
          title: "Başarılı",
          description: "Giriş yapıldı"
        });
      }
    } catch (error) {
      toast({
        title: "Hata",
        description: "Bir hata oluştu",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (signUpData.password !== signUpData.confirmPassword) {
      toast({
        title: "Hata",
        description: "Şifreler eşleşmiyor",
        variant: "destructive"
      });
      return;
    }

    if (signUpData.password.length < 6) {
      toast({
        title: "Hata",
        description: "Şifre en az 6 karakter olmalıdır",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      const userData = {
        name: signUpData.name,
        user_type: signUpData.userType,
        phone: signUpData.phone,
        ...(signUpData.userType === "lawyer" && {
          specialization: signUpData.specializations.join(", "),
          bar_association: signUpData.barAssociation,
          experience: signUpData.experience
        })
      };

      const { error } = await signUp(signUpData.email, signUpData.password, userData);
      
      if (error) {
        if (error.message?.includes("already registered")) {
          toast({
            title: "Kayıt Hatası",
            description: "Bu e-posta adresi zaten kayıtlı",
            variant: "destructive"
          });
        } else {
          toast({
            title: "Kayıt Hatası",
            description: error.message,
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
      toast({
        title: "Hata",
        description: "Bir hata oluştu",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-8">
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

                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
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
                          <Label htmlFor="experience">Deneyim (Yıl)</Label>
                          <Input
                            id="experience"
                            type="number"
                            value={signUpData.experience}
                            onChange={(e) => setSignUpData({...signUpData, experience: e.target.value})}
                            placeholder="Örn: 5"
                            min="0"
                            max="50"
                            required
                          />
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
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Auth;