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
