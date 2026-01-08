import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Facebook, Twitter, Linkedin, Instagram } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-transparent backdrop-blur-sm border-t border-white/10 mt-auto">
      <div className="container mx-auto px-4">
        {/* Main Footer Content */}
        <div className="py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="text-xl font-semibold text-white">
              Avukatımdan
            </div>
            <p className="text-white/60 text-sm leading-relaxed">
              Türkiye'nin en güvenilir avukat bulma platformu. 
              Hukuki ihtiyaçlarınız için doğru uzmanı bulmanızı sağlıyoruz.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-white/40 hover:text-white transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="text-white/40 hover:text-white transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-white/40 hover:text-white transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="#" className="text-white/40 hover:text-white transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Hızlı Linkler</h3>
            <div className="space-y-2">
              <Link to="/hakkimizda" className="block text-white/60 hover:text-white transition-colors text-sm">
                Hakkımızda
              </Link>
              <Link to="/misyonumuz" className="block text-white/60 hover:text-white transition-colors text-sm">
                Misyonumuz
              </Link>
              <Link to="/ozellikler" className="block text-white/60 hover:text-white transition-colors text-sm">
                Özellikler
              </Link>
              <Link to="/blog" className="block text-white/60 hover:text-white transition-colors text-sm">
                Blog
              </Link>
              <Link to="/abonelik-paketleri" className="block text-white/60 hover:text-white transition-colors text-sm">
                Abonelik Paketleri
              </Link>
            </div>
          </div>

          {/* Legal */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Yasal</h3>
            <div className="space-y-2">
              <Link to="/kullanim-sozlesmesi" className="block text-white/60 hover:text-white transition-colors text-sm">
                Kullanım Sözleşmesi
              </Link>
              <Link to="/gizlilik-politikasi" className="block text-white/60 hover:text-white transition-colors text-sm">
                Gizlilik Politikası
              </Link>
              <Link to="/cerez-politikasi" className="block text-white/60 hover:text-white transition-colors text-sm">
                Çerez Politikası
              </Link>
              <Link to="/mesafeli-satis-sozlesmesi" className="block text-white/60 hover:text-white transition-colors text-sm">
                Mesafeli Satış Sözleşmesi
              </Link>
              <a 
                href="https://www.resmigazete.gov.tr/eskiler/2025/11/20251104-9-1.pdf" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="block text-white/60 hover:text-white transition-colors text-sm"
              >
                2025-2026 AAÜT (Resmi Gazete)
              </a>
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">İletişim</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-sm text-white/60">
                <Mail className="w-4 h-4" />
                <span>info@avukatimdan.com</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-white/60">
                <Phone className="w-4 h-4" />
                <span>+90 (212) 123 45 67</span>
              </div>
              <div className="flex items-start space-x-3 text-sm text-white/60">
                <MapPin className="w-4 h-4 mt-1" />
                <span>Maslak Mahallesi, Büyükdere Cd. No:123<br />Sarıyer/İstanbul</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t border-white/10">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
            <p className="text-sm text-white/40">
              © 2024 Avukatımdan. Tüm hakları saklıdır.
            </p>
            <p className="text-sm text-white/40">
              Güvenli ve şeffaf hukuki hizmet platformu
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
