import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Facebook, Twitter, Linkedin, Instagram } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-white/5 backdrop-blur-md border-t border-legal-gold/20 mt-auto">
      <div className="container mx-auto px-4">
        {/* Main Footer Content */}
        <div className="py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="text-2xl font-bold text-white">
              Avukatımdan
            </div>
            <p className="text-white/80 text-sm leading-relaxed">
              Türkiye'nin en güvenilir avukat bulma platformu. 
              Hukuki ihtiyaçlarınız için doğru uzmanı bulmanızı sağlıyoruz.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-white/60 hover:text-legal-gold transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="text-white/60 hover:text-legal-gold transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-white/60 hover:text-legal-gold transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="#" className="text-white/60 hover:text-legal-gold transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Hızlı Linkler</h3>
            <div className="space-y-2">
              <Link to="/hakkimizda" className="block text-white/80 hover:text-legal-gold transition-colors text-sm">
                Hakkımızda
              </Link>
              <Link to="/misyonumuz" className="block text-white/80 hover:text-legal-gold transition-colors text-sm">
                Misyonumuz
              </Link>
              <Link to="/ozellikler" className="block text-white/80 hover:text-legal-gold transition-colors text-sm">
                Özellikler
              </Link>
              <Link to="/blog" className="block text-white/80 hover:text-legal-gold transition-colors text-sm">
                Blog
              </Link>
              <Link to="/abonelik-paketleri" className="block text-white/80 hover:text-legal-gold transition-colors text-sm">
                Abonelik Paketleri
              </Link>
            </div>
          </div>

          {/* Legal */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Yasal</h3>
            <div className="space-y-2">
              <Link to="/kullanim-sozlesmesi" className="block text-white/80 hover:text-legal-gold transition-colors text-sm">
                Kullanım Sözleşmesi
              </Link>
              <Link to="/gizlilik-politikasi" className="block text-white/80 hover:text-legal-gold transition-colors text-sm">
                Gizlilik Politikası
              </Link>
              <Link to="/cerez-politikasi" className="block text-white/80 hover:text-legal-gold transition-colors text-sm">
                Çerez Politikası
              </Link>
              <Link to="/mesafeli-satis-sozlesmesi" className="block text-white/80 hover:text-legal-gold transition-colors text-sm">
                Mesafeli Satış Sözleşmesi
              </Link>
              <Link to="/kvkk-aydinlatma-metni" className="block text-white/80 hover:text-legal-gold transition-colors text-sm">
                KVKK Aydınlatma Metni
              </Link>
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">İletişim</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-sm text-white/80">
                <Mail className="w-4 h-4 text-legal-gold" />
                <span>info@avukatimdan.com</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-white/80">
                <Phone className="w-4 h-4 text-legal-gold" />
                <span>+90 (212) 123 45 67</span>
              </div>
              <div className="flex items-start space-x-3 text-sm text-white/80">
                <MapPin className="w-4 h-4 text-legal-gold mt-1" />
                <span>Maslak Mahallesi, Büyükdere Cd. No:123<br />Sarıyer/İstanbul</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
            <p className="text-sm text-white/70">
              © 2024 Avukatımdan. Tüm hakları saklıdır.
            </p>
            <p className="text-sm text-white/70">
              Güvenli ve şeffaf hukuki hizmet platformu
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;