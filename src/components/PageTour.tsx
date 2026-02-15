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
  | "homepage";

interface PageTourProps {
  pageKey: PageKey;
}

const TOUR_STEPS: Record<PageKey, Step[]> = {
  homepage: [
    {
      target: '[data-tour="homepage-welcome"]',
      content: "Avukatımdan platformuna hoş geldiniz! Bu tur size ana sayfanın özelliklerini tanıtacak.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="homepage-search"]',
      content: "Buradan şehir, uzmanlık alanı ve deneyim gibi kriterlere göre avukat arayabilirsiniz.",
      placement: "bottom",
    },
    {
      target: '[data-tour="homepage-case-cta"]',
      content: "Dava ilanı oluşturarak avukatların size ulaşmasını sağlayabilirsiniz.",
      placement: "top",
    },
    {
      target: '[data-tour="homepage-how-it-works"]',
      content: "Platform nasıl çalışır adım adım burada açıklanmaktadır.",
      placement: "top",
    },
  ],
  lawyerSearch: [
    {
      target: '[data-tour="search-welcome"]',
      content: "Avukat Arama sayfasına hoş geldiniz! Burada ihtiyacınıza uygun avukat bulabilirsiniz.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="search-form"]',
      content: "Bu arama formunu kullanarak şehir, uzmanlık alanı ve alt hizmet kriterlerine göre filtreleme yapabilirsiniz.",
      placement: "bottom",
    },
    {
      target: '[data-tour="search-filters"]',
      content: "Gelişmiş filtreler ile dava aşaması, dil tercihi ve fiyat aralığı gibi detaylı kriterlere göre sonuçları daraltın.",
      placement: "bottom",
    },
    {
      target: '[data-tour="search-results"]',
      content: "Filtrelere uyan avukatlar burada listelenir. Kartlara tıklayarak hizmet detaylarını görebilirsiniz.",
      placement: "top",
    },
  ],
  caseListings: [
    {
      target: '[data-tour="case-listings-welcome"]',
      content: "Dava İlanları sayfasına hoş geldiniz! Müvekkillerin oluşturduğu ilanları inceleyin ve başvurun.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="case-listings-stats"]',
      content: "Burada aktif ilan sayısı, başvurularınız ve görüntülenen ilan sayısını takip edebilirsiniz.",
      placement: "bottom",
    },
    {
      target: '[data-tour="case-listings-search"]',
      content: "Arama ve filtreleme araçlarıyla uzmanlık alanınıza uygun ilanları bulun.",
      placement: "bottom",
    },
    {
      target: '[data-tour="case-listings-grid"]',
      content: "Dava ilanları burada listelenir. İlana tıklayarak detaylarını görüp başvurabilirsiniz.",
      placement: "top",
    },
  ],
  createCaseListing: [
    {
      target: '[data-tour="create-case-welcome"]',
      content: "Dava İlanı Oluşturma formuna hoş geldiniz! Hukuki sorununuz için avukat bulmak üzere ilan oluşturun.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="create-case-form"]',
      content: "Bu formu doldurarak dava ilanınızı oluşturabilirsiniz. Uzmanlık alanı, açıklama ve bütçe bilgilerini girin.",
      placement: "top",
    },
  ],
  myCaseListings: [
    {
      target: '[data-tour="my-cases-welcome"]',
      content: "Dava İlanlarım sayfasına hoş geldiniz! Oluşturduğunuz ilanları ve başvuruları buradan yönetin.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="my-cases-stats"]',
      content: "Toplam ilan, aktif ilan, toplam başvuru ve bekleyen başvuru sayılarınızı burada görebilirsiniz.",
      placement: "bottom",
    },
    {
      target: '[data-tour="my-cases-tabs"]',
      content: "Aktif ve kapatılan ilanlarınız arasında geçiş yapabilirsiniz.",
      placement: "bottom",
    },
    {
      target: '[data-tour="my-cases-new-btn"]',
      content: "Yeni bir dava ilanı oluşturmak için bu butona tıklayın.",
      placement: "left",
    },
  ],
  lawyerMyCases: [
    {
      target: '[data-tour="lawyer-cases-welcome"]',
      content: "Davalarım sayfasına hoş geldiniz! Tüm randevularınızı ve iş akışlarınızı buradan yönetin.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="lawyer-cases-stats"]',
      content: "Toplam dava, bekleyen işlem, aktif süreç ve acil aksiyon sayılarınız burada görüntülenir.",
      placement: "bottom",
    },
    {
      target: '[data-tour="lawyer-cases-tabs"]',
      content: "Sekmeler ile tüm davalar, bekleyen, aktif, tamamlanan davalar ve başvurular arasında geçiş yapın.",
      placement: "bottom",
    },
  ],
  myMeetings: [
    {
      target: '[data-tour="meetings-welcome"]',
      content: "Görüşmelerim sayfasına hoş geldiniz! Tüm randevu ve görüntülü görüşmelerinizi buradan takip edin.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="meetings-panel"]',
      content: "Yaklaşan ve geçmiş görüşmeleriniz burada listelenir. Görüşme saatine yakın 'Katıl' butonu aktif olur.",
      placement: "top",
    },
  ],
  profileSettings: [
    {
      target: '[data-tour="profile-welcome"]',
      content: "Profil Ayarları sayfasına hoş geldiniz! Kişisel bilgilerinizi ve güvenlik tercihlerinizi buradan yönetin.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="profile-info"]',
      content: "Kişisel bilgilerinizi (ad, telefon, konum) bu bölümde güncelleyebilirsiniz.",
      placement: "bottom",
    },
    {
      target: '[data-tour="profile-security"]',
      content: "Şifre değiştirme ve iki faktörlü doğrulama gibi güvenlik ayarlarınız burada yer alır.",
      placement: "bottom",
    },
  ],
  settings: [
    {
      target: '[data-tour="settings-welcome"]',
      content: "Ayarlar sayfasına hoş geldiniz! Tema, bildirimler, gizlilik ve takvim tercihlerinizi özelleştirin.",
      placement: "center",
      disableBeacon: true,
    },
    {
      target: '[data-tour="settings-appearance"]',
      content: "Açık/koyu tema ve dil tercihlerinizi bu bölümde ayarlayabilirsiniz.",
      placement: "bottom",
    },
    {
      target: '[data-tour="settings-notifications"]',
      content: "E-posta, SMS, push bildirimleri ve randevu hatırlatmalarını açıp kapatabilirsiniz.",
      placement: "bottom",
    },
    {
      target: '[data-tour="settings-privacy"]',
      content: "Profil görünürlüğü ve iletişim bilgilerinizin paylaşım ayarlarını yönetin.",
      placement: "bottom",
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
        last: "Bitir",
        next: "İleri",
        skip: "Geç",
      }}
      styles={{
        options: {
          primaryColor: "#ffffff",
          backgroundColor: "#000000",
          textColor: "#ffffff",
          arrowColor: "#000000",
          overlayColor: "rgba(0, 0, 0, 0.7)",
          zIndex: 10000,
        },
        tooltip: {
          borderRadius: 12,
          fontSize: 14,
          backgroundColor: "#000000",
          color: "#ffffff",
          border: "1px solid rgba(255,255,255,0.15)",
        },
        buttonNext: {
          borderRadius: 8,
          padding: "8px 16px",
          backgroundColor: "#ffffff",
          color: "#000000",
          fontWeight: 600,
        },
        buttonBack: {
          borderRadius: 8,
          marginRight: 8,
          color: "#ffffff",
        },
        buttonSkip: {
          color: "rgba(255,255,255,0.6)",
        },
        tooltipTitle: {
          color: "#ffffff",
        },
        tooltipContent: {
          color: "rgba(255,255,255,0.85)",
        },
      }}
    />
  );
};
