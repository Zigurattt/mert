import { Button } from "@/components/ui/button";
import { UserCircle, Menu } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import UserProfileMenu from "@/components/UserProfileMenu";

const Header = () => {
  const location = useLocation();
  const { user, loading } = useAuth();
  
  return (
    <header className="bg-white border-b border-border sticky top-0 z-50">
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

          {/* Auth Section */}
          <div className="flex items-center space-x-4">
            {loading ? (
              <div className="w-10 h-10 rounded-full bg-muted animate-pulse" />
            ) : user ? (
              <div className="flex items-center space-x-3">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium">
                    {user.user_metadata?.name || user.email?.split('@')[0]}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {user.user_metadata?.user_type === 'lawyer' ? 'Avukat' : 'Müvekkil'}
                  </p>
                </div>
                <UserProfileMenu />
              </div>
            ) : (
              <>
                <Button 
                  variant="ghost" 
                  className="text-foreground hover:text-foreground hover:bg-accent/10"
                  asChild
                >
                  <Link to="/auth">
                    <UserCircle className="w-4 h-4 mr-2" />
                    Giriş Yap
                  </Link>
                </Button>
                <Button 
                  variant="outline"
                  className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                  asChild
                >
                  <Link to="/auth">
                    Kayıt Ol
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;