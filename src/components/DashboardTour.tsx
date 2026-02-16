import { useState, useEffect } from "react";
import Joyride, { CallBackProps, STATUS, Step } from "react-joyride";

interface DashboardTourProps {
  userType: "client" | "lawyer";
}

const clientSteps: Step[] = [
  {
    target: '[data-tour="client-welcome"]',
    content: "Müvekkil Panelinize hoş geldiniz! Bu tur size panelin temel özelliklerini tanıtacak.",
    placement: "center",
    disableBeacon: true,
  },
  {
    target: '[data-tour="client-stats"]',
    content: "Burada randevu sayınızı, bakiyenizi ve genel durumunuzu görebilirsiniz.",
    placement: "bottom",
  },
  {
    target: '[data-tour="client-tabs"]',
    content: "Bu sekmeler ile iş akışı, takvim, mesajlar, ödemeler ve daha fazlasına erişebilirsiniz.",
    placement: "bottom",
  },
  {
    target: '[data-tour="client-sidebar"]',
    content: "Sol menüden tüm bölümlere hızlıca ulaşabilirsiniz.",
    placement: "right",
  },
];

const lawyerSteps: Step[] = [
  {
    target: '[data-tour="lawyer-welcome"]',
    content: "Avukat Panelinize hoş geldiniz! Bu tur size panelin temel özelliklerini tanıtacak.",
    placement: "center",
    disableBeacon: true,
  },
  {
    target: '[data-tour="lawyer-stats"]',
    content: "Randevu sayınızı, tamamlanan görüşmeleri, bekleyen işlemleri ve kazancınızı burada takip edebilirsiniz.",
    placement: "bottom",
  },
  {
    target: '[data-tour="lawyer-sidebar"]',
    content: "Sol menüden müvekkiller, takvim, dava dosyaları ve daha fazlasına erişin.",
    placement: "right",
  },
  {
    target: '[data-tour="lawyer-profile-completion"]',
    content: "Profil tamamlama oranınızı burada görüp eksik bilgilerinizi tamamlayabilirsiniz.",
    placement: "bottom",
  },
];

const TOUR_KEY_PREFIX = "dashboard_tour_completed_";

export const DashboardTour = ({ userType }: DashboardTourProps) => {
  const [run, setRun] = useState(false);
  const storageKey = `${TOUR_KEY_PREFIX}${userType}`;

  useEffect(() => {
    const completed = localStorage.getItem(storageKey);
    if (!completed) {
      // Delay start so DOM elements mount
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

  const steps = userType === "client" ? clientSteps : lawyerSteps;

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
