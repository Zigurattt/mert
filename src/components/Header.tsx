import { LegalNavbar } from "@/components/ui/legal-navbar";
import { useAuth } from "@/contexts/AuthContext";

const Header = () => {
  const { user, loading } = useAuth();
  
  const authConfig = {
    login: { text: user ? "Profil" : "Giriş Yap", url: user ? "/profile" : "/auth" },
    signup: { text: user ? "Çıkış" : "Kayıt Ol", url: user ? "/logout" : "/auth" },
  };
  
  return <LegalNavbar auth={authConfig} />;
};

export default Header;