import { LegalNavbar } from "@/components/ui/legal-navbar";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import UserProfileMenu from "./UserProfileMenu";

const Header = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/');
      toast({
        title: "Başarıyla çıkış yapıldı",
        description: "Tekrar görüşmek üzere!",
      });
    } catch (error) {
      toast({
        title: "Hata",
        description: "Çıkış yapılırken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };
  
  const authConfig = {
    login: { text: user ? "Profil" : "Giriş Yap", url: user ? "/profile" : "/auth" },
    signup: { text: user ? "Çıkış" : "Kayıt Ol", url: user ? "/logout" : "/auth", onClick: user ? handleLogout : undefined },
  };
  
  return user ? <UserProfileMenu /> : <LegalNavbar auth={authConfig} />;
};

export default Header;