import { Button } from "@/components/ui/button";
import { UserCircle } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const Header = () => {
  const location = useLocation();
  
  return (
    <header className="bg-white border-b border-border">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="text-2xl font-bold text-foreground">
              Avukatımdan
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link 
              to="/ozellikler" 
              className="text-foreground hover:text-primary transition-colors"
            >
              Özellikler
            </Link>
            <Link 
              to="/hakkimizda" 
              className="text-foreground hover:text-primary transition-colors"
            >
              Hakkımızda
            </Link>
            <Link 
              to="/blog" 
              className="text-foreground hover:text-primary transition-colors"
            >
              Blog
            </Link>
            <Link 
              to="/abonelik-paketleri" 
              className="text-foreground hover:text-primary transition-colors"
            >
              Fiyatlar
            </Link>
          </nav>

          {/* Auth Buttons */}
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              className="text-foreground hover:text-primary"
              asChild
            >
              <Link to="/giris-yap">
                <UserCircle className="w-4 h-4 mr-2" />
                Giriş Yap
              </Link>
            </Button>
            <Button 
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              asChild
            >
              <Link to="/kayit-ol">
                Kayıt Ol
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;