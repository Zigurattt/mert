import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Navigate } from "react-router-dom";
import { Eye, EyeOff, UserPlus, LogIn } from "lucide-react";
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
    specialization: "",
    barAssociation: "",
    experience: ""
  });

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
          specialization: signUpData.specialization,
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
                          <Label htmlFor="specialization">Uzmanlık Alanı</Label>
                          <Input
                            id="specialization"
                            value={signUpData.specialization}
                            onChange={(e) => setSignUpData({...signUpData, specialization: e.target.value})}
                            placeholder="Örn: Ceza Hukuku"
                            required
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="barAssociation">Baro</Label>
                          <Select value={signUpData.barAssociation} onValueChange={(value) => setSignUpData({...signUpData, barAssociation: value})}>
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