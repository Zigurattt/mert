import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const Auth = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isLogin = location.pathname === "/giris-yap";
  const [userType, setUserType] = useState<"client" | "lawyer">("client");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLogin && !acceptedTerms) {
      alert("Lütfen kullanım sözleşmesini kabul edin.");
      return;
    }
    
    // Simulate login/registration
    if (isLogin) {
      // Navigate to appropriate dashboard based on user type
      if (userType === "lawyer") {
        navigate("/avukat-dashboard");
      } else {
        navigate("/musvekkil-dashboard");
      }
    } else {
      // After successful registration, navigate to login
      navigate("/giris-yap");
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <div className="container mx-auto px-4 py-12 flex-1">
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">
                {isLogin ? "Giriş Yap" : "Kayıt Ol"}
              </CardTitle>
              <CardDescription>
                {isLogin 
                  ? "Hesabınıza giriş yapın" 
                  : "Yeni hesap oluşturun"
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!isLogin && (
                <Tabs value={userType} onValueChange={(value) => setUserType(value as "client" | "lawyer")} className="mb-6">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="client">Müvekkil</TabsTrigger>
                    <TabsTrigger value="lawyer">Avukat</TabsTrigger>
                  </TabsList>
                </Tabs>
              )}

              <form className="space-y-4" onSubmit={handleSubmit}>
                {!isLogin && (
                  <div className="space-y-2">
                    <Label htmlFor="name">Ad Soyad</Label>
                    <Input id="name" placeholder="Adınız ve soyadınız" />
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">E-posta</Label>
                  <Input id="email" type="email" placeholder="ornek@email.com" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Şifre</Label>
                  <Input id="password" type="password" placeholder="********" />
                </div>

                {!isLogin && userType === "lawyer" && (
                  <div className="space-y-2">
                    <Label htmlFor="baroNo">Baro Sicil No</Label>
                    <Input id="baroNo" placeholder="Baro sicil numaranız" />
                  </div>
                )}

                {!isLogin && (
                  <div className="flex items-start space-x-2">
                    <Checkbox 
                      id="terms" 
                      checked={acceptedTerms}
                      onCheckedChange={(checked) => setAcceptedTerms(checked as boolean)}
                    />
                    <div className="grid gap-1.5 leading-none">
                      <Label 
                        htmlFor="terms"
                        className="text-sm font-normal leading-snug peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        <Link to="/kullanim-sozlesmesi" className="text-primary hover:underline">
                          Kullanım Sözleşmesi
                        </Link>'ni okudum ve kabul ediyorum.
                      </Label>
                    </div>
                  </div>
                )}

                <Button 
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90"
                  disabled={!isLogin && !acceptedTerms}
                >
                  {isLogin ? "Giriş Yap" : "Kayıt Ol"}
                </Button>
              </form>

              <div className="mt-4 text-center text-sm">
                {isLogin ? (
                  <>
                    Hesabınız yok mu?{" "}
                    <Link to="/kayit-ol" className="text-primary hover:underline">
                      Kayıt olun
                    </Link>
                  </>
                ) : (
                  <>
                    Zaten hesabınız var mı?{" "}
                    <Link to="/giris-yap" className="text-primary hover:underline">
                      Giriş yapın
                    </Link>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Auth;