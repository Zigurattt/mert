import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Facebook, Twitter, Linkedin, Instagram } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const Footer = () => {
  const { t } = useLanguage();

  return (
    <footer className="bg-card/50 backdrop-blur-md border-t border-border mt-auto">
      <div className="container mx-auto px-4">
        <div className="py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <div className="text-xl font-bold text-foreground tracking-tight">Avukatımdan</div>
            <p className="text-muted-foreground text-sm leading-relaxed">{t('footer.description')}</p>
            <div className="flex space-x-3 pt-1">
              {[Facebook, Twitter, Linkedin, Instagram].map((Icon, i) => (
                <a key={i} href="#" className="p-2 rounded-lg bg-secondary hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all duration-200">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-foreground uppercase tracking-widest">{t('footer.quickLinks')}</h3>
            <div className="space-y-2.5">
              {[
                { to: "/hakkimizda", label: t('nav.about') },
                { to: "/misyonumuz", label: t('footer.mission') },
                { to: "/ozellikler", label: t('nav.features') },
                { to: "/blog", label: t('nav.blog') },
                { to: "/abonelik-paketleri", label: t('footer.subscriptionPackages') },
              ].map(link => (
                <Link key={link.to} to={link.to} className="block text-muted-foreground hover:text-foreground transition-colors text-sm">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-foreground uppercase tracking-widest">{t('footer.legal')}</h3>
            <div className="space-y-2.5">
              {[
                { to: "/kullanim-sozlesmesi", label: t('footer.terms') },
                { to: "/gizlilik-politikasi", label: t('footer.privacy') },
                { to: "/cerez-politikasi", label: t('footer.cookies') },
                { to: "/mesafeli-satis-sozlesmesi", label: t('footer.distanceSales') },
              ].map(link => (
                <Link key={link.to} to={link.to} className="block text-muted-foreground hover:text-foreground transition-colors text-sm">
                  {link.label}
                </Link>
              ))}
              <a href="https://www.resmigazete.gov.tr/eskiler/2025/11/20251104-9-1.pdf" target="_blank" rel="noopener noreferrer" className="block text-muted-foreground hover:text-foreground transition-colors text-sm">
                {t('footer.officialGazette')}
              </a>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-foreground uppercase tracking-widest">{t('footer.contact')}</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                <Mail className="w-4 h-4 text-primary/70" /><span>info@avukatimdan.com</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                <Phone className="w-4 h-4 text-primary/70" /><span>+90 (212) 123 45 67</span>
              </div>
              <div className="flex items-start space-x-3 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4 mt-0.5 text-primary/70" />
                <span>Maslak Mahallesi, Büyükdere Cd. No:123<br />Sarıyer/İstanbul</span>
              </div>
            </div>
          </div>
        </div>
        <div className="py-6 border-t border-border">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
            <p className="text-xs text-muted-foreground">{t('footer.copyright')}</p>
            <p className="text-xs text-muted-foreground">{t('footer.securePlatform')}</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;