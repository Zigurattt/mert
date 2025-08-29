import { LegalNavbar } from "@/components/ui/legal-navbar";
import { useAuth } from "@/contexts/AuthContext";

const Header = () => {
  const { user } = useAuth();
  
  return <LegalNavbar showUserProfile={!!user} />;
};

export default Header;