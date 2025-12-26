"use client";

import { cn } from "@/lib/utils";
import { 
  Search, 
  FileText, 
  Shield, 
  Calendar, 
  MessageSquare, 
  Scale,
  CreditCard,
  CheckCircle2,
  Upload,
  Clock,
  AlertTriangle,
  Video,
  FileCheck,
  Wallet,
  ArrowRight,
  Users
} from "lucide-react";
import type React from "react";

interface HowItWorksProps extends React.HTMLAttributes<HTMLElement> {}

interface StepCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  benefits: string[];
}

const StepCard: React.FC<StepCardProps> = ({
  icon,
  title,
  description,
  benefits,
}) => (
  <div
    className={cn(
      "relative rounded-2xl border border-border bg-card p-6 text-card-foreground transition-all duration-300 ease-in-out",
      "hover:scale-105 hover:shadow-lg hover:border-primary/50 hover:bg-muted"
    )}
  >
    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-muted text-primary">
      {icon}
    </div>
    <h3 className="mb-2 text-xl font-semibold">{title}</h3>
    <p className="mb-6 text-muted-foreground">{description}</p>
    <ul className="space-y-3">
      {benefits.map((benefit, index) => (
        <li key={index} className="flex items-center gap-3">
          <div className="flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-primary/20">
            <div className="h-2 w-2 rounded-full bg-primary"></div>
          </div>
          <span className="text-muted-foreground text-sm">{benefit}</span>
        </li>
      ))}
    </ul>
  </div>
);

interface FlowSectionProps {
  title: string;
  subtitle: string;
  steps: StepCardProps[];
  isReversed?: boolean;
}

const FlowSection: React.FC<FlowSectionProps> = ({ title, subtitle, steps }) => (
  <div className="mb-16">
    <div className="text-center mb-10">
      <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground">{subtitle}</p>
    </div>
    
    {/* Step Indicators with Connecting Line */}
    <div className="relative mx-auto mb-8 w-full max-w-5xl">
      <div
        aria-hidden="true"
        className="absolute left-[16.6667%] top-1/2 h-0.5 w-[66.6667%] -translate-y-1/2 bg-border"
      ></div>
      <div className="relative grid grid-cols-3">
        {steps.map((_, index) => (
          <div
            key={index}
            className="flex h-8 w-8 items-center justify-center justify-self-center rounded-full bg-muted font-semibold text-foreground ring-4 ring-background"
          >
            {index + 1}
          </div>
        ))}
      </div>
    </div>

    {/* Steps Grid */}
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-3">
      {steps.map((step, index) => (
        <StepCard
          key={index}
          icon={step.icon}
          title={step.title}
          description={step.description}
          benefits={step.benefits}
        />
      ))}
    </div>
  </div>
);

// Workflow Timeline Component
interface WorkflowStepProps {
  stepNumber: number;
  title: string;
  description: string;
  actor: "client" | "lawyer" | "admin" | "system";
  deadline?: string;
  warning?: string;
  isLast?: boolean;
}

const WorkflowStep: React.FC<WorkflowStepProps> = ({
  stepNumber,
  title,
  description,
  actor,
  deadline,
  warning,
  isLast = false,
}) => {
  const actorColors = {
    client: "bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-500/30",
    lawyer: "bg-purple-500/20 text-purple-600 dark:text-purple-400 border-purple-500/30",
    admin: "bg-orange-500/20 text-orange-600 dark:text-orange-400 border-orange-500/30",
    system: "bg-green-500/20 text-green-600 dark:text-green-400 border-green-500/30",
  };

  const actorLabels = {
    client: "Müvekkil",
    lawyer: "Avukat",
    admin: "Admin",
    system: "Sistem",
  };

  const actorIcons = {
    client: <Users className="h-4 w-4" />,
    lawyer: <Scale className="h-4 w-4" />,
    admin: <Shield className="h-4 w-4" />,
    system: <Clock className="h-4 w-4" />,
  };

  return (
    <div className="relative flex gap-4">
      {/* Timeline Line */}
      {!isLast && (
        <div className="absolute left-5 top-12 w-0.5 h-[calc(100%-2rem)] bg-border" />
      )}
      
      {/* Step Number */}
      <div className="relative flex-shrink-0 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm z-10">
        {stepNumber}
      </div>
      
      {/* Content */}
      <div className="flex-1 pb-8">
        <div className="rounded-xl border border-border bg-card p-4 hover:shadow-md transition-shadow">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <h4 className="font-semibold text-foreground">{title}</h4>
            <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border", actorColors[actor])}>
              {actorIcons[actor]}
              {actorLabels[actor]}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mb-3">{description}</p>
          
          {deadline && (
            <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 bg-amber-500/10 px-3 py-1.5 rounded-lg mb-2">
              <Clock className="h-3.5 w-3.5" />
              <span>Süre: {deadline}</span>
            </div>
          )}
          
          {warning && (
            <div className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400 bg-red-500/10 px-3 py-1.5 rounded-lg">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>{warning}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Service Workflow Section
const ServiceWorkflowSection: React.FC = () => {
  const workflowSteps: WorkflowStepProps[] = [
    {
      stepNumber: 1,
      title: "Randevu Oluşturma",
      description: "Müvekkil, avukatın profilinden hizmet seçer ve uygun tarih/saat belirleyerek randevu talebinde bulunur.",
      actor: "client",
    },
    {
      stepNumber: 2,
      title: "Kapora Ödemesi (%20)",
      description: "Randevuyu onaylamak için toplam hizmet bedelinin %20'si kapora olarak ödenir. Bu tutar escrow hesabında güvenle tutulur.",
      actor: "client",
      deadline: "Randevu oluşturulurken anında",
    },
    {
      stepNumber: 3,
      title: "Avukat Onayı / Reddi",
      description: "Avukat randevu talebini değerlendirir. Kabul ederse süreç devam eder, reddederse kapora iade edilir.",
      actor: "lawyer",
      deadline: "24 saat içinde yanıt",
      warning: "Yanıt verilmezse randevu otomatik iptal, kapora iade edilir",
    },
    {
      stepNumber: 4,
      title: "Hizmet Sözleşmesi Onayı",
      description: "Her iki taraf da platform standart hizmet sözleşmesini okur ve onaylar. İptal koşulları, süre limitleri ve yaptırımlar burada belirtilir.",
      actor: "system",
    },
    {
      stepNumber: 5,
      title: "Zorunlu Belge Yükleme",
      description: "Avukat, hizmete başlamadan önce dava ile ilgili zorunlu belgeleri sisteme yükler. Admin doğrulaması beklenir.",
      actor: "lawyer",
      deadline: "Randevudan 48 saat önce",
      warning: "Belgeler yüklenmezse randevu askıya alınır",
    },
    {
      stepNumber: 6,
      title: "Belge Doğrulama",
      description: "Admin ekibi yüklenen belgeleri inceler ve onaylar. Eksik veya hatalı belgeler düzeltme için geri gönderilir.",
      actor: "admin",
      deadline: "24 saat içinde inceleme",
      warning: "3 kez reddedilen belgeler randevu iptaline neden olur",
    },
    {
      stepNumber: 7,
      title: "Kalan Ödeme (%80)",
      description: "Belgeler onaylandıktan sonra müvekkil kalan tutarı öder. Bu tutar da escrow hesabında görüşme sonrasına kadar bekletilir.",
      actor: "client",
      deadline: "Randevudan 24 saat önce",
      warning: "Ödeme yapılmazsa randevu iptal, kapora ceza olarak kesilir",
    },
    {
      stepNumber: 8,
      title: "Online Görüşme / Yüz Yüze Randevu",
      description: "Belirlenen tarih ve saatte görüşme gerçekleşir. Online görüşmeler platform üzerinden yapılır ve kayıt altına alınır.",
      actor: "system",
    },
    {
      stepNumber: 9,
      title: "Hizmet Tamamlama & Değerlendirme",
      description: "Görüşme sonrası müvekkil hizmeti onaylar ve avukatı değerlendirir. Escrow'daki tutar avukata aktarılır.",
      actor: "client",
      deadline: "Görüşmeden sonra 48 saat",
    },
    {
      stepNumber: 10,
      title: "Ödeme Aktarımı",
      description: "Platform komisyonu düşüldükten sonra avukata ödeme yapılır. Fatura ve makbuzlar otomatik oluşturulur.",
      actor: "system",
    },
  ];

  return (
    <div className="mb-16">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
          <FileCheck className="h-4 w-4" />
          Detaylı İş Akışı
        </div>
        <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
          Dava Hizmeti İş Akışı
        </h3>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Randevudan ödemeye kadar her adım şeffaf, güvenli ve zaman sınırlı. Her iki taraf da korunur.
        </p>
      </div>

      {/* Actor Legend */}
      <div className="flex flex-wrap justify-center gap-4 mb-8">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20">
          <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          <span className="text-sm text-blue-600 dark:text-blue-400">Müvekkil</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20">
          <Scale className="h-4 w-4 text-purple-600 dark:text-purple-400" />
          <span className="text-sm text-purple-600 dark:text-purple-400">Avukat</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20">
          <Shield className="h-4 w-4 text-orange-600 dark:text-orange-400" />
          <span className="text-sm text-orange-600 dark:text-orange-400">Admin</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20">
          <Clock className="h-4 w-4 text-green-600 dark:text-green-400" />
          <span className="text-sm text-green-600 dark:text-green-400">Sistem</span>
        </div>
      </div>

      {/* Workflow Timeline */}
      <div className="mx-auto max-w-3xl bg-background/50 backdrop-blur-sm rounded-2xl border border-border p-6 md:p-8">
        {workflowSteps.map((step, index) => (
          <WorkflowStep
            key={step.stepNumber}
            {...step}
            isLast={index === workflowSteps.length - 1}
          />
        ))}
      </div>

      {/* Cancellation & Penalties Info */}
      <div className="mx-auto max-w-4xl mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Client Cancellation */}
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Users className="h-5 w-5" />
            </div>
            <h4 className="font-semibold text-foreground">Müvekkil İptal Koşulları</h4>
          </div>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
              <span>Avukat onayından önce: <strong className="text-foreground">Tam iade</strong></span>
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
              <span>Onaydan sonra, 48+ saat önce: <strong className="text-foreground">%10 kesinti</strong></span>
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
              <span>24 saatten az kala: <strong className="text-foreground">%20 kapora kaybı</strong></span>
            </li>
          </ul>
        </div>

        {/* Lawyer Cancellation */}
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
              <Scale className="h-5 w-5" />
            </div>
            <h4 className="font-semibold text-foreground">Avukat İptal Koşulları</h4>
          </div>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
              <span>Onay vermeden: <strong className="text-foreground">Cezasız red</strong></span>
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
              <span>Onaydan sonra: <strong className="text-foreground">Profil puanı düşer</strong></span>
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
              <span>Aylık 3+ red: <strong className="text-foreground">Geçici askıya alma</strong></span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export const HowItWorks: React.FC<HowItWorksProps> = ({
  className,
  ...props
}) => {
  const clientToLawyerSteps: StepCardProps[] = [
    {
      icon: <Search className="h-6 w-6" />,
      title: "Avukat Arayın",
      description:
        "Uzmanlık alanı, konum ve bütçenize göre baro sicil kayıtlı avukatları filtreleyin.",
      benefits: [
        "Baro sicil numarası ile doğrulanmış avukatlar",
        "Detaylı profil ve uzmanlık alanları",
        "Şeffaf ücret bilgisi ve değerlendirmeler",
      ],
    },
    {
      icon: <Calendar className="h-6 w-6" />,
      title: "Randevu Alın",
      description:
        "Avukatın takviminden uygun saatleri görüp online veya yüz yüze görüşme planlayın.",
      benefits: [
        "Gerçek zamanlı müsaitlik takvimi",
        "Online video görüşme seçeneği",
        "Otomatik randevu hatırlatmaları",
      ],
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: "Güvenli Ödeme",
      description:
        "Escrow sistemi ile ödemeniz iş tamamlanana kadar güvende tutulur.",
      benefits: [
        "Escrow ile korunan ödemeler",
        "İş tamamlanmadan ödeme yapılmaz",
        "Anlaşmazlık durumunda arabuluculuk",
      ],
    },
  ];

  const caseListingSteps: StepCardProps[] = [
    {
      icon: <FileText className="h-6 w-6" />,
      title: "Davanızı İlan Edin",
      description:
        "Dava detaylarınızı ve bütçenizi belirleyerek ilan oluşturun.",
      benefits: [
        "Detaylı dava açıklaması",
        "Bütçe aralığı belirleme",
        "Gizlilik garantisi",
      ],
    },
    {
      icon: <Scale className="h-6 w-6" />,
      title: "Teklifleri Değerlendirin",
      description:
        "Uzman avukatlardan gelen başvuruları inceleyin ve karşılaştırın.",
      benefits: [
        "Avukat profillerini karşılaştırma",
        "Teklif ve yaklaşım açıklamaları",
        "Doğrudan iletişim imkanı",
      ],
    },
    {
      icon: <MessageSquare className="h-6 w-6" />,
      title: "Güvenli İşbirliği",
      description:
        "Seçtiğiniz avukatla güvenli mesajlaşma ve dosya paylaşımı yapın.",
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
      className={cn("w-full bg-background/50 backdrop-blur-sm py-16 sm:py-24", className)}
      {...props}
    >
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="mx-auto mb-16 max-w-4xl text-center">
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

        {/* Detailed Service Workflow */}
        <ServiceWorkflowSection />

        {/* Trust Badges */}
        <div className="mt-16 mx-auto max-w-4xl">
          <div className="rounded-2xl border border-border bg-card/50 backdrop-blur-sm p-8">
            <h3 className="text-xl font-semibold text-center text-foreground mb-6">
              Her İki Taraf da Korunur
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mx-auto mb-3">
                  <Shield className="h-6 w-6" />
                </div>
                <h4 className="font-medium text-foreground mb-1">Escrow Koruması</h4>
                <p className="text-sm text-muted-foreground">
                  Ödemeler iş tamamlanana kadar güvende
                </p>
              </div>
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mx-auto mb-3">
                  <FileText className="h-6 w-6" />
                </div>
                <h4 className="font-medium text-foreground mb-1">Güvenli Dosya Paylaşımı</h4>
                <p className="text-sm text-muted-foreground">
                  Şifreli ve güvenli belge aktarımı
                </p>
              </div>
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mx-auto mb-3">
                  <Scale className="h-6 w-6" />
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