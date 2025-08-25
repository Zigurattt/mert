import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, useLocation } from "react-router-dom";
import Header from "@/components/Header";

const Auth = () => {
  const location = useLocation();
  const isLogin = location.pathname === "/giris-yap";
  const [userType, setUserType] = useState<"client" | "lawyer">("client");

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-12">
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

              <form className="space-y-4">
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

                <Button className="w-full bg-primary hover:bg-primary/90">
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
    </div>
  );
};

export default Auth;