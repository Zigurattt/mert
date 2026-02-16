import { useState, useEffect } from "react";
import Joyride, { CallBackProps, STATUS, Step } from "react-joyride";

type PageKey =
  | "lawyerSearch"
  | "caseListings"
  | "createCaseListing"
  | "myCaseListings"
  | "lawyerMyCases"
  | "myMeetings"
  | "profileSettings"
  | "settings"
  | "homepage"
  | "legalResearch"
  | "documentGenerator"
  | "mediation"
  | "videoMeeting";

interface PageTourProps {
  pageKey: PageKey;
}

const TOUR_STEPS: Record<PageKey, Step[]> = {
  homepage: [
    {
      target: '[data-tour="homepage-welcome"]',
      content: "🏛️ Avukatımdan platformuna hoş geldiniz! Size ana sayfanın temel özelliklerini tanıtacağız.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="homepage-search"]',
      content: "🔍 Şehir, uzmanlık alanı ve deneyim gibi kriterlere göre size en uygun avukatı bulun.",
      placement: "bottom",
    },
    {
      target: '[data-tour="homepage-case-cta"]',
      content: "📋 Dava ilanı oluşturarak avukatların doğrudan size ulaşmasını sağlayabilirsiniz.",
      placement: "top",
    },
    {
      target: '[data-tour="homepage-how-it-works"]',
      content: "📖 Platform nasıl çalışır? Adım adım rehberimizi inceleyin.",
      placement: "top",
    },
  ],
  lawyerSearch: [
    {
      target: '[data-tour="search-welcome"]',
      content: "⚖️ Avukat Arama — İhtiyacınıza en uygun hukuk profesyonelini keşfedin.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="search-form"]',
      content: "📝 Şehir, uzmanlık alanı ve alt hizmet kriterlerine göre filtreleme yaparak arama başlatın.",
      placement: "bottom",
    },
    {
      target: '[data-tour="search-filters"]',
      content: "🎯 Gelişmiş filtrelerle dava aşaması, dil tercihi ve fiyat aralığına göre sonuçları daraltın.",
      placement: "bottom",
    },
    {
      target: '[data-tour="search-results"]',
      content: "👤 Kriterlere uyan avukatlar burada listelenir. Kartlara tıklayarak detaylı profili görüntüleyin.",
      placement: "top",
    },
  ],
  caseListings: [
    {
      target: '[data-tour="case-listings-welcome"]',
      content: "📢 Dava İlanları — Müvekkillerin yayınladığı ilanları inceleyin ve başvurunuzu iletin.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="case-listings-stats"]',
      content: "📊 Aktif ilan sayısı, başvuru durumunuz ve görüntüleme istatistiklerinizi takip edin.",
      placement: "bottom",
    },
    {
      target: '[data-tour="case-listings-search"]',
      content: "🔎 Arama ve filtreleme ile uzmanlık alanınıza uygun ilanları hızlıca bulun.",
      placement: "bottom",
    },
    {
      target: '[data-tour="case-listings-grid"]',
      content: "📋 İlanlar burada listelenir. Detaylarını görüntüleyip tek tıkla başvuru yapabilirsiniz.",
      placement: "top",
    },
  ],
  createCaseListing: [
    {
      target: '[data-tour="create-case-welcome"]',
      content: "✏️ Dava İlanı Oluşturun — Hukuki sorununuz için en doğru avukatı bulmanın en hızlı yolu.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="create-case-form"]',
      content: "📄 Uzmanlık alanı, açıklama ve bütçe bilgilerini girerek ilanınızı yayınlayın.",
      placement: "top",
    },
  ],
  myCaseListings: [
    {
      target: '[data-tour="my-cases-welcome"]',
      content: "📁 Dava İlanlarım — Oluşturduğunuz ilanları ve gelen başvuruları tek ekrandan yönetin.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="my-cases-stats"]',
      content: "📈 Toplam ilan, aktif ilan, başvuru ve bekleyen başvuru sayılarınız burada.",
      placement: "bottom",
    },
    {
      target: '[data-tour="my-cases-tabs"]',
      content: "🗂️ Aktif ve kapatılan ilanlarınız arasında geçiş yapın.",
      placement: "bottom",
    },
    {
      target: '[data-tour="my-cases-new-btn"]',
      content: "➕ Yeni bir dava ilanı oluşturmak için bu butona tıklayın.",
      placement: "left",
    },
  ],
  lawyerMyCases: [
    {
      target: '[data-tour="lawyer-cases-welcome"]',
      content: "⚖️ Davalarım — Tüm randevularınızı, iş akışlarınızı ve belge süreçlerinizi buradan yönetin.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="lawyer-cases-stats"]',
      content: "📊 Toplam dava, bekleyen işlem, aktif süreç ve acil aksiyon sayılarınız.",
      placement: "bottom",
    },
    {
      target: '[data-tour="lawyer-cases-tabs"]',
      content: "🗂️ Tüm davalar, bekleyen, aktif, tamamlanan ve başvurular arasında geçiş yapın.",
      placement: "bottom",
    },
  ],
  myMeetings: [
    {
      target: '[data-tour="meetings-welcome"]',
      content: "📹 Görüşmelerim — Tüm randevu ve görüntülü görüşmelerinizi buradan takip edin.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="meetings-panel"]',
      content: "📅 Yaklaşan ve geçmiş görüşmeleriniz listelenir. Görüşme saatine yakın 'Katıl' butonu aktifleşir.",
      placement: "top",
    },
  ],
  profileSettings: [
    {
      target: '[data-tour="profile-welcome"]',
      content: "👤 Profil Ayarları — Kişisel bilgilerinizi ve güvenlik tercihlerinizi yönetin.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="profile-info"]',
      content: "📝 Ad, telefon ve konum bilgilerinizi bu bölümde güncelleyin.",
      placement: "bottom",
    },
    {
      target: '[data-tour="profile-security"]',
      content: "🔒 Şifre değiştirme ve iki faktörlü doğrulama ayarlarınız burada.",
      placement: "bottom",
    },
  ],
  settings: [
    {
      target: '[data-tour="settings-welcome"]',
      content: "⚙️ Ayarlar — Tema, bildirimler, gizlilik ve takvim tercihlerinizi özelleştirin.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="settings-appearance"]',
      content: "🎨 Açık/koyu tema ve dil tercihlerinizi ayarlayın.",
      placement: "bottom",
    },
    {
      target: '[data-tour="settings-notifications"]',
      content: "🔔 E-posta, SMS, push bildirimleri ve randevu hatırlatmalarını yönetin.",
      placement: "bottom",
    },
    {
      target: '[data-tour="settings-privacy"]',
      content: "🛡️ Profil görünürlüğü ve iletişim bilgilerinizin paylaşım ayarlarını düzenleyin.",
      placement: "bottom",
    },
  ],
  legalResearch: [
    {
      target: '[data-tour="legal-research-welcome"]',
      content: "🔍 Emsal Karar Arama — Yargıtay, Danıştay ve BAM kararlarını detaylı olarak araştırın.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="legal-research-stats"]',
      content: "📊 2.5 milyondan fazla karar, 150+ daire ve güncel içtihat veritabanı istatistikleri.",
      placement: "bottom",
    },
    {
      target: '[data-tour="legal-research-search"]',
      content: "📝 Anahtar kelime, mahkeme türü, hukuk dalı ve tarih aralığı ile arama yapın.",
      placement: "bottom",
    },
    {
      target: '[data-tour="legal-research-saved"]',
      content: "⭐ Kaydettiğiniz kararları bu panelden hızlıca erişin ve yönetin.",
      placement: "left",
    },
  ],
  documentGenerator: [
    {
      target: '[data-tour="doc-gen-welcome"]',
      content: "📄 Dilekçe & Sözleşme Oluşturucu — UYAP ve TBB uyumlu hukuki belge taslakları hazırlayın.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="doc-gen-tabs"]',
      content: "🗂️ Dilekçe Oluşturucu ve Sözleşme Analizi modülleri arasında geçiş yapın.",
      placement: "bottom",
    },
    {
      target: '[data-tour="doc-gen-content"]',
      content: "✍️ Seçtiğiniz modüle göre şablon seçin, bilgileri doldurun ve profesyonel taslak oluşturun.",
      placement: "top",
    },
  ],
  mediation: [
    {
      target: '[data-tour="mediation-welcome"]',
      content: "🤝 Arabuluculuk Hizmeti — Taraf yönetimi, toplantı tutanağı ve canlı düzenleme araçları.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="mediation-content"]',
      content: "📋 Tarafları tanımlayın, toplantı tutanağı oluşturun ve canlı olarak düzenleyin.",
      placement: "top",
    },
  ],
  videoMeeting: [
    {
      target: '[data-tour="meeting-welcome"]',
      content: "📹 Görüntülü Görüşme — Jitsi ile güvenli, uçtan uca şifreli hukuki görüşmeler yapın.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="meeting-video"]',
      content: "🎥 Görüşme ekranınız burada. Kamera, mikrofon ve ekran paylaşımı kontrollerinizi kullanın.",
      placement: "bottom",
    },
    {
      target: '[data-tour="meeting-sidebar"]',
      content: "📝 Sağ panelde notlarınızı tutun, transkripti takip edin ve görüşme detaylarını görüntüleyin.",
      placement: "left",
    },
  ],
};

const TOUR_STORAGE_PREFIX = "page_tour_completed_";

export const PageTour = ({ pageKey }: PageTourProps) => {
  const [run, setRun] = useState(false);
  const storageKey = `${TOUR_STORAGE_PREFIX}${pageKey}`;

  useEffect(() => {
    const completed = localStorage.getItem(storageKey);
    if (!completed) {
      const timer = setTimeout(() => setRun(true), 1500);
      return () => clearTimeout(timer);
    }
  }, [storageKey]);

  const handleCallback = (data: CallBackProps) => {
    const { status } = data;
    if (status === STATUS.FINISHED || status === STATUS.SKIPPED) {
      setRun(false);
      localStorage.setItem(storageKey, "true");
    }
  };

  const steps = TOUR_STEPS[pageKey];
  if (!steps || steps.length === 0) return null;

  return (
    <Joyride
      steps={steps}
      run={run}
      continuous
      showSkipButton
      showProgress
      scrollToFirstStep
      callback={handleCallback}
      locale={{
        back: "Geri",
        close: "Kapat",
        last: "Tamamla",
        next: "Sonraki Adım →",
        skip: "Turu Geç",
      }}
      styles={{
        options: {
          primaryColor: "#ffffff",
          backgroundColor: "#0a0a0a",
          textColor: "#f5f5f5",
          arrowColor: "#0a0a0a",
          overlayColor: "rgba(0, 0, 0, 0.75)",
          zIndex: 10000,
        },
        tooltip: {
          borderRadius: 16,
          fontSize: 14,
          lineHeight: 1.6,
          backgroundColor: "#0a0a0a",
          color: "#f5f5f5",
          border: "1px solid rgba(255,255,255,0.12)",
          boxShadow: "0 25px 60px -12px rgba(0,0,0,0.5), 0 0 40px -8px rgba(255,255,255,0.05)",
          padding: "20px 24px",
        },
        buttonNext: {
          borderRadius: 10,
          padding: "10px 20px",
          backgroundColor: "#ffffff",
          color: "#000000",
          fontWeight: 600,
          fontSize: 13,
          letterSpacing: "0.01em",
        },
        buttonBack: {
          borderRadius: 10,
          marginRight: 10,
          color: "rgba(255,255,255,0.7)",
          fontSize: 13,
        },
        buttonSkip: {
          color: "rgba(255,255,255,0.4)",
          fontSize: 12,
        },
        tooltipTitle: {
          color: "#ffffff",
          fontSize: 16,
          fontWeight: 700,
        },
        tooltipContent: {
          color: "rgba(255,255,255,0.85)",
          fontSize: 14,
        },
        spotlight: {
          borderRadius: 12,
        },
        beacon: {
          display: "none",
        },
      }}
    />
  );
};
