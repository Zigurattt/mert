import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Facebook, Twitter, Linkedin, Instagram } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const Footer = () => {
  const { t } = useLanguage();

  return (
    <footer className="bg-transparent backdrop-blur-sm border-t border-white/10 mt-auto">
      <div className="container mx-auto px-4">
        <div className="py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="text-xl font-semibold text-white">Avukatımdan</div>
            <p className="text-white/60 text-sm leading-relaxed">{t('footer.description')}</p>
            <div className="flex space-x-4">
              <a href="#" className="text-white/40 hover:text-white transition-colors"><Facebook className="w-5 h-5" /></a>
              <a href="#" className="text-white/40 hover:text-white transition-colors"><Twitter className="w-5 h-5" /></a>
              <a href="#" className="text-white/40 hover:text-white transition-colors"><Linkedin className="w-5 h-5" /></a>
              <a href="#" className="text-white/40 hover:text-white transition-colors"><Instagram className="w-5 h-5" /></a>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">{t('footer.quickLinks')}</h3>
            <div className="space-y-2">
              <Link to="/hakkimizda" className="block text-white/60 hover:text-white transition-colors text-sm">{t('nav.about')}</Link>
              <Link to="/misyonumuz" className="block text-white/60 hover:text-white transition-colors text-sm">{t('footer.mission')}</Link>
              <Link to="/ozellikler" className="block text-white/60 hover:text-white transition-colors text-sm">{t('nav.features')}</Link>
              <Link to="/blog" className="block text-white/60 hover:text-white transition-colors text-sm">{t('nav.blog')}</Link>
              <Link to="/abonelik-paketleri" className="block text-white/60 hover:text-white transition-colors text-sm">{t('footer.subscriptionPackages')}</Link>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">{t('footer.legal')}</h3>
            <div className="space-y-2">
              <Link to="/kullanim-sozlesmesi" className="block text-white/60 hover:text-white transition-colors text-sm">{t('footer.terms')}</Link>
              <Link to="/gizlilik-politikasi" className="block text-white/60 hover:text-white transition-colors text-sm">{t('footer.privacy')}</Link>
              <Link to="/cerez-politikasi" className="block text-white/60 hover:text-white transition-colors text-sm">{t('footer.cookies')}</Link>
              <Link to="/mesafeli-satis-sozlesmesi" className="block text-white/60 hover:text-white transition-colors text-sm">{t('footer.distanceSales')}</Link>
              <a href="https://www.resmigazete.gov.tr/eskiler/2025/11/20251104-9-1.pdf" target="_blank" rel="noopener noreferrer" className="block text-white/60 hover:text-white transition-colors text-sm">{t('footer.officialGazette')}</a>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">{t('footer.contact')}</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-sm text-white/60"><Mail className="w-4 h-4" /><span>info@avukatimdan.com</span></div>
              <div className="flex items-center space-x-3 text-sm text-white/60"><Phone className="w-4 h-4" /><span>+90 (212) 123 45 67</span></div>
              <div className="flex items-start space-x-3 text-sm text-white/60"><MapPin className="w-4 h-4 mt-1" /><span>Maslak Mahallesi, Büyükdere Cd. No:123<br />Sarıyer/İstanbul</span></div>
            </div>
          </div>
        </div>
        {/* TBB Reklam Yasağı uyumu — kalıcı SaaS pozisyonlama disclaimer'ı */}
        <div className="py-5 border-t border-white/10">
          <p className="text-xs text-white/50 leading-relaxed text-center max-w-4xl mx-auto">
            Avukatımdan, baro sicilli avukatların kendi mesleki faaliyetlerini yürütmek için kullandıkları
            bağımsız bir <strong className="text-white/70">teknik altyapı ve bilgi paylaşım yazılımıdır (SaaS)</strong>.
            Platform; hukuki hizmet sunmaz, avukatlık faaliyetinde bulunmaz, iş getirmez, aracılık etmez ve
            avukatları müvekkillere yönlendirmez. Tüm hukuki danışmanlık ve temsil ilişkisi, doğrudan müvekkil ile
            avukat arasında kurulur. Listeleme sırası tarafsız ve rotasyonludur; ücretli öne çıkarma yoktur.
            Türkiye Barolar Birliği Meslek Kuralları ve Reklam Yasağı Yönetmeliği'ne uyum esastır.
          </p>
        </div>
        <div className="py-6 border-t border-white/10">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
            <p className="text-sm text-white/40">{t('footer.copyright')}</p>
            <p className="text-sm text-white/40">{t('footer.securePlatform')}</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
