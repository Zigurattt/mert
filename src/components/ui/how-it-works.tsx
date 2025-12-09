"use client";

import { cn } from "@/lib/utils";
import { Search, FileText, Shield, Calendar, MessageSquare, Scale } from "lucide-react";
import type React from "react";
import FlipCard from "./flip-card";

interface HowItWorksProps extends React.HTMLAttributes<HTMLElement> {}

interface StepData {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  description: string;
  benefits: string[];
}

interface FlowSectionProps {
  title: string;
  subtitle: string;
  steps: StepData[];
}

const FlowSection: React.FC<FlowSectionProps> = ({ title, subtitle, steps }) => (
  <div className="mb-20">
    <div className="text-center mb-12">
      <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground">{subtitle}</p>
    </div>
    
    {/* Step Indicators with Connecting Line */}
    <div className="relative mx-auto mb-10 w-full max-w-5xl">
      <div
        aria-hidden="true"
        className="absolute left-[16.6667%] top-1/2 h-0.5 w-[66.6667%] -translate-y-1/2 bg-border"
      ></div>
      <div className="relative grid grid-cols-3">
        {steps.map((_, index) => (
          <div
            key={index}
            className="flex h-10 w-10 items-center justify-center justify-self-center rounded-full bg-primary font-bold text-primary-foreground ring-4 ring-background shadow-lg"
          >
            {index + 1}
          </div>
        ))}
      </div>
    </div>

    {/* Flip Cards Grid */}
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-3">
      {steps.map((step, index) => (
        <FlipCard
          key={index}
          icon={step.icon}
          title={step.title}
          subtitle={step.subtitle}
          description={step.description}
          benefits={step.benefits}
        />
      ))}
    </div>
  </div>
);

export const HowItWorks: React.FC<HowItWorksProps> = ({
  className,
  ...props
}) => {
  const clientToLawyerSteps: StepData[] = [
    {
      icon: <Search className="h-6 w-6" />,
      title: "Avukat Arayın",
      subtitle: "Uzmanlık alanı ve konuma göre filtreleyin",
      description:
        "Uzmanlık alanı, konum ve bütçenize göre baro sicil kayıtlı avukatları filtreleyin. Detaylı profiller ve değerlendirmeler ile en uygun avukatı bulun.",
      benefits: [
        "Baro sicil numarası ile doğrulanmış",
        "Detaylı profil ve uzmanlık alanları",
        "Şeffaf ücret ve değerlendirmeler",
      ],
    },
    {
      icon: <Calendar className="h-6 w-6" />,
      title: "Randevu Alın",
      subtitle: "Takvimden uygun saatleri görün",
      description:
        "Avukatın gerçek zamanlı takviminden uygun saatleri görüp online veya yüz yüze görüşme planlayın. Otomatik hatırlatmalar ile randevunuzu kaçırmayın.",
      benefits: [
        "Gerçek zamanlı müsaitlik takvimi",
        "Online video görüşme seçeneği",
        "Otomatik randevu hatırlatmaları",
      ],
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: "Güvenli Ödeme",
      subtitle: "Escrow sistemi ile korunan ödemeler",
      description:
        "Escrow sistemi ile ödemeniz iş tamamlanana kadar güvende tutulur. Anlaşmazlık durumunda profesyonel arabuluculuk hizmeti sunulur.",
      benefits: [
        "Escrow ile korunan ödemeler",
        "İş tamamlanmadan ödeme yapılmaz",
        "Anlaşmazlık durumunda arabuluculuk",
      ],
    },
  ];

  const caseListingSteps: StepData[] = [
    {
      icon: <FileText className="h-6 w-6" />,
      title: "Davanızı İlan Edin",
      subtitle: "Detayları ve bütçenizi belirleyin",
      description:
        "Dava detaylarınızı açıklayın ve bütçe aralığınızı belirleyerek ilan oluşturun. Gizliliğiniz garanti altında, sadece başvuran avukatlar görür.",
      benefits: [
        "Detaylı dava açıklaması",
        "Bütçe aralığı belirleme",
        "Gizlilik garantisi",
      ],
    },
    {
      icon: <Scale className="h-6 w-6" />,
      title: "Teklifleri Değerlendirin",
      subtitle: "Avukat başvurularını karşılaştırın",
      description:
        "Uzman avukatlardan gelen başvuruları inceleyin ve karşılaştırın. Her avukatın yaklaşımını ve teklif detaylarını görün.",
      benefits: [
        "Avukat profillerini karşılaştırma",
        "Teklif ve yaklaşım açıklamaları",
        "Doğrudan iletişim imkanı",
      ],
    },
    {
      icon: <MessageSquare className="h-6 w-6" />,
      title: "Güvenli İşbirliği",
      subtitle: "Şifreli mesajlaşma ve dosya paylaşımı",
      description:
        "Seçtiğiniz avukatla güvenli mesajlaşma ve dosya paylaşımı yapın. Dava sürecinizi zaman çizelgesi ile takip edin.",
      benefits: [
        "Şifreli mesajlaşma sistemi",
        "Güvenli dosya aktarımı",
        "Dava takip ve zaman çizelgesi",
      ],
    },
  ];

  return (
    <section
      id="how-it-works"
      className={cn("w-full bg-background/50 backdrop-blur-sm py-20 sm:py-28", className)}
      {...props}
    >
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="mx-auto mb-20 max-w-4xl text-center">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-4">
            Sistem Nasıl Çalışır?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            İster avukat arayın ister davanızı ilan edin - her iki yol da güvenli, şeffaf ve etkili
          </p>
        </div>

        {/* Client to Lawyer Flow */}
        <FlowSection
          title="Avukat Bulun"
          subtitle="Doğru avukatı bulun, randevu alın, güvenle çalışın"
          steps={clientToLawyerSteps}
        />

        {/* Case Listing Flow */}
        <FlowSection
          title="Dava İlanı Verin"
          subtitle="Davanızı ilan edin, teklifler alın, en uygun avukatı seçin"
          steps={caseListingSteps}
        />

        {/* Trust Badges */}
        <div className="mt-8 mx-auto max-w-4xl">
          <div className="rounded-2xl border border-border bg-card/50 backdrop-blur-sm p-8">
            <h3 className="text-xl font-semibold text-center text-foreground mb-6">
              Her İki Taraf da Korunur
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="group cursor-pointer">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary mx-auto mb-3 transition-all duration-300 group-hover:scale-110 group-hover:bg-primary/20">
                  <Shield className="h-7 w-7" />
                </div>
                <h4 className="font-medium text-foreground mb-1">Escrow Koruması</h4>
                <p className="text-sm text-muted-foreground">
                  Ödemeler iş tamamlanana kadar güvende
                </p>
              </div>
              <div className="group cursor-pointer">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary mx-auto mb-3 transition-all duration-300 group-hover:scale-110 group-hover:bg-primary/20">
                  <FileText className="h-7 w-7" />
                </div>
                <h4 className="font-medium text-foreground mb-1">Güvenli Dosya Paylaşımı</h4>
                <p className="text-sm text-muted-foreground">
                  Şifreli ve güvenli belge aktarımı
                </p>
              </div>
              <div className="group cursor-pointer">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary mx-auto mb-3 transition-all duration-300 group-hover:scale-110 group-hover:bg-primary/20">
                  <Scale className="h-7 w-7" />
                </div>
                <h4 className="font-medium text-foreground mb-1">Baro Sicil Doğrulaması</h4>
                <p className="text-sm text-muted-foreground">
                  Tüm avukatlar resmi kayıtlarla doğrulanmış
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
