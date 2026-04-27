import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Facebook, Twitter, Linkedin, Instagram } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const Footer = () => {
  const { t } = useLanguage();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-background border-t border-border mt-auto">
      <div className="container mx-auto px-4">
        <div className="py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <div className="editorial-logo text-base text-foreground">Avukatımdan</div>
            <p className="text-muted-foreground text-sm leading-relaxed">{t('footer.description')}</p>
            <div className="flex space-x-4">
              <a href="#" aria-label="Facebook" className="text-muted-foreground hover:text-primary transition-colors"><Facebook className="w-5 h-5" /></a>
              <a href="#" aria-label="Twitter" className="text-muted-foreground hover:text-primary transition-colors"><Twitter className="w-5 h-5" /></a>
              <a href="#" aria-label="LinkedIn" className="text-muted-foreground hover:text-primary transition-colors"><Linkedin className="w-5 h-5" /></a>
              <a href="#" aria-label="Instagram" className="text-muted-foreground hover:text-primary transition-colors"><Instagram className="w-5 h-5" /></a>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-foreground uppercase tracking-[0.18em]">{t('footer.quickLinks')}</h3>
            <div className="space-y-2">
              <Link to="/hakkimizda" className="block text-muted-foreground hover:text-primary transition-colors text-sm">{t('nav.about')}</Link>
              <Link to="/misyonumuz" className="block text-muted-foreground hover:text-primary transition-colors text-sm">{t('footer.mission')}</Link>
              <Link to="/ozellikler" className="block text-muted-foreground hover:text-primary transition-colors text-sm">{t('nav.features')}</Link>
              <Link to="/blog" className="block text-muted-foreground hover:text-primary transition-colors text-sm">{t('nav.blog')}</Link>
              <Link to="/abonelik-paketleri" className="block text-muted-foreground hover:text-primary transition-colors text-sm">{t('footer.subscriptionPackages')}</Link>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-foreground uppercase tracking-[0.18em]">{t('footer.legal')}</h3>
            <div className="space-y-2">
              <Link to="/kullanim-sozlesmesi" className="block text-muted-foreground hover:text-primary transition-colors text-sm">{t('footer.terms')}</Link>
              <Link to="/gizlilik-politikasi" className="block text-muted-foreground hover:text-primary transition-colors text-sm">{t('footer.privacy')}</Link>
              <Link to="/cerez-politikasi" className="block text-muted-foreground hover:text-primary transition-colors text-sm">{t('footer.cookies')}</Link>
              <Link to="/mesafeli-satis-sozlesmesi" className="block text-muted-foreground hover:text-primary transition-colors text-sm">{t('footer.distanceSales')}</Link>
              <a href="https://www.resmigazete.gov.tr/eskiler/2025/11/20251104-9-1.pdf" target="_blank" rel="noopener noreferrer" className="block text-muted-foreground hover:text-primary transition-colors text-sm">{t('footer.officialGazette')}</a>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-foreground uppercase tracking-[0.18em]">{t('footer.contact')}</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-sm text-muted-foreground"><Mail className="w-4 h-4 text-primary" /><span>info@avukatimdan.com</span></div>
              <div className="flex items-center space-x-3 text-sm text-muted-foreground"><Phone className="w-4 h-4 text-primary" /><span>+90 (212) 123 45 67</span></div>
              <div className="flex items-start space-x-3 text-sm text-muted-foreground"><MapPin className="w-4 h-4 mt-1 text-primary" /><span>Maslak Mahallesi, Büyükdere Cd. No:123<br />Sarıyer/İstanbul</span></div>
            </div>
          </div>
        </div>

        {/* TBB Reklam Yasağı uyumu — kalıcı SaaS pozisyonlama disclaimer'ı */}
        <div className="py-5 border-t border-border">
          <p className="text-xs text-muted-foreground leading-relaxed text-center max-w-4xl mx-auto">
            Avukatımdan, baro sicilli avukatların kendi mesleki faaliyetlerini yürütmek için kullandıkları
            bağımsız bir <strong className="text-foreground/80">teknik altyapı ve bilgi paylaşım yazılımıdır (SaaS)</strong>.
            Platform; hukuki hizmet sunmaz, avukatlık faaliyetinde bulunmaz, iş getirmez, aracılık etmez ve
            avukatları müvekkillere yönlendirmez. Tüm hukuki danışmanlık ve temsil ilişkisi, doğrudan müvekkil ile
            avukat arasında kurulur. Listeleme sırası tarafsız ve rotasyonludur; ücretli öne çıkarma yoktur.
            Türkiye Barolar Birliği Meslek Kuralları ve Reklam Yasağı Yönetmeliği'ne uyum esastır.
          </p>
        </div>

        {/* Aksan tarzı yıl + telif satırı — bold rakam + regular metin */}
        <div className="py-6 border-t border-border">
          <div className="flex flex-col md:flex-row justify-between items-center gap-3 md:gap-0">
            <div className="flex items-baseline gap-2">
              <span className="editorial-logo text-2xl font-semibold text-foreground tracking-[0.12em]">
                {currentYear}
              </span>
              <span className="text-sm text-muted-foreground">· Avukatımdan</span>
            </div>
            <p className="text-xs text-muted-foreground">{t('footer.copyright')}</p>
            <p className="text-xs text-muted-foreground">{t('footer.securePlatform')}</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
