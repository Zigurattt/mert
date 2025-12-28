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
import React from "react";
import { motion } from "framer-motion";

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
  index?: number;
}

const WorkflowStep: React.FC<WorkflowStepProps> = ({
  stepNumber,
  title,
  description,
  actor,
  deadline,
  warning,
  isLast = false,
  index = 0,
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
    <motion.div 
      className="relative flex gap-4"
      initial={{ opacity: 0, x: -30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ 
        duration: 0.5, 
        delay: index * 0.1,
        ease: [0.25, 0.46, 0.45, 0.94]
      }}
    >
      {/* Timeline Line */}
      {!isLast && (
        <motion.div 
          className="absolute left-5 top-12 w-0.5 bg-border origin-top"
          initial={{ height: 0 }}
          whileInView={{ height: "calc(100% - 2rem)" }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: index * 0.1 + 0.3 }}
        />
      )}
      
      {/* Step Number */}
      <motion.div 
        className="relative flex-shrink-0 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm z-10"
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ 
          type: "spring",
          stiffness: 300,
          damping: 20,
          delay: index * 0.1
        }}
        whileHover={{ scale: 1.15 }}
      >
        {stepNumber}
      </motion.div>
      
      {/* Content */}
      <div className="flex-1 pb-8">
        <motion.div 
          className="rounded-xl border border-border bg-card p-4 transition-all duration-300 cursor-pointer"
          whileHover={{ 
            scale: 1.02, 
            boxShadow: "0 10px 40px -10px rgba(0,0,0,0.15)",
            borderColor: "hsl(var(--primary) / 0.5)"
          }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <h4 className="font-semibold text-foreground">{title}</h4>
            <motion.span 
              className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border", actorColors[actor])}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 + 0.2 }}
            >
              {actorIcons[actor]}
              {actorLabels[actor]}
            </motion.span>
          </div>
          <p className="text-sm text-muted-foreground mb-3">{description}</p>
          
          {deadline && (
            <motion.div 
              className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 bg-amber-500/10 px-3 py-1.5 rounded-lg mb-2"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 + 0.3 }}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Süre: {deadline}</span>
            </motion.div>
          )}
          
          {warning && (
            <motion.div 
              className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400 bg-red-500/10 px-3 py-1.5 rounded-lg"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 + 0.35 }}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>{warning}</span>
            </motion.div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
};

// Service Workflow Section with Tabs
const ServiceWorkflowSection: React.FC = () => {
  const [activeTab, setActiveTab] = React.useState<"listing" | "accepted">("listing");

  // Dava İlanı Oluşturulduğunda - Müvekkil Perspektifi
  const listingWorkflowSteps: WorkflowStepProps[] = [
    {
      stepNumber: 1,
      title: "📋 Dava İlanı Oluşturma",
      description: "Müvekkil, dava detaylarını, uzmanlık alanını ve bütçe aralığını belirleyerek ilan oluşturur. İlan 30 gün boyunca aktif kalır.",
      actor: "client",
      deadline: "İlan süresi: 30 gün",
    },
    {
      stepNumber: 2,
      title: "⏳ Avukat Başvurularını Bekleme",
      description: "Uzman avukatlar ilana başvuru yapar. Her başvuruda avukatın yaklaşımı, tahmini süresi ve teklifi görüntülenir.",
      actor: "system",
    },
    {
      stepNumber: 3,
      title: "🔍 Başvuruları Değerlendirme",
      description: "Müvekkil, gelen başvuruları inceler, avukat profillerini karşılaştırır ve sorularını güvenli mesajlaşma ile iletir.",
      actor: "client",
    },
    {
      stepNumber: 4,
      title: "✅ Avukat Seçimi",
      description: "En uygun avukat seçilir. Bu anda kapora ödeme süreci başlar ve iş akışı 'Avukat Dava Aldığında' sürecine geçer.",
      actor: "client",
      warning: "Seçim yapılmazsa ilan süresi sonunda otomatik kapanır",
    },
  ];

  // Avukat Dava Aldığında - Detaylı İş Akışı
  const acceptedWorkflowSteps: WorkflowStepProps[] = [
    {
      stepNumber: 1,
      title: "💰 Kapora Ödemesi (%20)",
      description: "Müvekkil, toplam hizmet bedelinin %20'sini kapora olarak öder. Bu tutar escrow hesabında güvenle muhafaza edilir.",
      actor: "client",
      deadline: "Avukat seçiminden itibaren 24 saat",
      warning: "Süresinde ödenmezse avukat ataması iptal edilir",
    },
    {
      stepNumber: 2,
      title: "📝 Hizmet Sözleşmesi İmzası",
      description: "Platform standart hizmet sözleşmesi her iki tarafa sunulur. İptal koşulları, süre limitleri ve yaptırımlar burada açıkça belirtilir.",
      actor: "system",
      deadline: "Kapora sonrası anında",
    },
    {
      stepNumber: 3,
      title: "📁 Zorunlu Belge Yükleme",
      description: "Avukat, dava ile ilgili zorunlu belgeleri (vekaletname, kimlik, dava evrakları) sisteme yükler. Admin doğrulaması beklenir.",
      actor: "lawyer",
      deadline: "Sözleşme imzasından 72 saat içinde",
      warning: "Belgeler yüklenmezse süreç askıya alınır",
    },
    {
      stepNumber: 4,
      title: "🔒 Belge Doğrulama",
      description: "Admin ekibi yüklenen belgeleri güvenlik ve doğruluk açısından inceler. Eksik veya hatalı belgeler düzeltme için geri gönderilir.",
      actor: "admin",
      deadline: "24 saat içinde inceleme",
      warning: "3 kez reddedilen belgeler dava iptaline neden olur",
    },
    {
      stepNumber: 5,
      title: "💳 Kalan Ödeme (%80)",
      description: "Belgeler onaylandıktan sonra müvekkil kalan %80 tutarı öder. Bu tutar escrow hesabında hizmet tamamlanana kadar bekletilir.",
      actor: "client",
      deadline: "Belge onayından 48 saat içinde",
      warning: "Ödeme yapılmazsa dava iptal, kapora ceza olarak kesilir",
    },
    {
      stepNumber: 6,
      title: "⚖️ Hizmet Süreci Başlangıcı",
      description: "Avukat dava üzerinde çalışmaya başlar. Müvekkil ile güvenli mesajlaşma ve dosya paylaşımı platform üzerinden yapılır.",
      actor: "lawyer",
    },
    {
      stepNumber: 7,
      title: "📊 İlerleme Takibi",
      description: "Dava zaman çizelgesi güncellenir. Önemli gelişmeler, duruşma tarihleri ve belgeler sistem üzerinden paylaşılır.",
      actor: "system",
    },
    {
      stepNumber: 8,
      title: "🎯 Hizmet Tamamlama",
      description: "Dava sonuçlandığında avukat hizmeti tamamlandı olarak işaretler. Müvekkil onayı beklenir.",
      actor: "lawyer",
    },
    {
      stepNumber: 9,
      title: "⭐ Onay & Değerlendirme",
      description: "Müvekkil hizmeti onaylar ve avukatı puanlar. Onay verilmezse 72 saat sonra otomatik onay devreye girer.",
      actor: "client",
      deadline: "Tamamlamadan 72 saat içinde",
    },
    {
      stepNumber: 10,
      title: "🏦 Ödeme Aktarımı",
      description: "Platform komisyonu (%10) düşüldükten sonra avukata ödeme yapılır. Fatura ve makbuzlar otomatik oluşturulur.",
      actor: "system",
    },
  ];

  const activeSteps = activeTab === "listing" ? listingWorkflowSteps : acceptedWorkflowSteps;

  return (
    <motion.div 
      className="mb-16"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <motion.div 
        className="text-center mb-10"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <motion.div 
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4"
          initial={{ scale: 0.8, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          <FileCheck className="h-4 w-4" />
          Detaylı İş Akışı
        </motion.div>
        <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
          Dava Hizmeti İş Akışı
        </h3>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Her adım şeffaf, güvenli ve zaman sınırlı. Süreçleri aşağıdan inceleyin.
        </p>
      </motion.div>

      {/* Tab Navigation */}
      <motion.div 
        className="flex flex-col sm:flex-row justify-center gap-3 mb-8"
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <motion.button
          onClick={() => setActiveTab("listing")}
          className={cn(
            "flex items-center gap-3 px-6 py-4 rounded-xl border-2 transition-all duration-300 text-left",
            activeTab === "listing" 
              ? "border-primary bg-primary/10 shadow-lg shadow-primary/20" 
              : "border-border bg-card hover:border-primary/50 hover:bg-muted"
          )}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className={cn(
            "flex h-12 w-12 items-center justify-center rounded-xl text-2xl",
            activeTab === "listing" ? "bg-primary text-primary-foreground" : "bg-muted"
          )}>
            📋
          </div>
          <div>
            <div className={cn(
              "font-semibold",
              activeTab === "listing" ? "text-primary" : "text-foreground"
            )}>
              Dava İlanı Oluşturulduğunda
            </div>
            <div className="text-sm text-muted-foreground">Müvekkil perspektifi • 4 adım</div>
          </div>
        </motion.button>

        <motion.button
          onClick={() => setActiveTab("accepted")}
          className={cn(
            "flex items-center gap-3 px-6 py-4 rounded-xl border-2 transition-all duration-300 text-left",
            activeTab === "accepted" 
              ? "border-primary bg-primary/10 shadow-lg shadow-primary/20" 
              : "border-border bg-card hover:border-primary/50 hover:bg-muted"
          )}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className={cn(
            "flex h-12 w-12 items-center justify-center rounded-xl text-2xl",
            activeTab === "accepted" ? "bg-primary text-primary-foreground" : "bg-muted"
          )}>
            ⚖️
          </div>
          <div>
            <div className={cn(
              "font-semibold",
              activeTab === "accepted" ? "text-primary" : "text-foreground"
            )}>
              Avukat Dava Aldığında
            </div>
            <div className="text-sm text-muted-foreground">Tam süreç • 10 adım</div>
          </div>
        </motion.button>
      </motion.div>

      {/* Actor Legend */}
      <motion.div 
        className="flex flex-wrap justify-center gap-4 mb-8"
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        {[
          { icon: Users, label: "Müvekkil", color: "blue" },
          { icon: Scale, label: "Avukat", color: "purple" },
          { icon: Shield, label: "Admin", color: "orange" },
          { icon: Clock, label: "Sistem", color: "green" },
        ].map((actor, idx) => (
          <motion.div 
            key={actor.label}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full cursor-pointer"
            style={{
              backgroundColor: actor.color === "blue" ? "rgba(59, 130, 246, 0.1)" :
                              actor.color === "purple" ? "rgba(168, 85, 247, 0.1)" :
                              actor.color === "orange" ? "rgba(249, 115, 22, 0.1)" :
                              "rgba(34, 197, 94, 0.1)",
              borderWidth: "1px",
              borderStyle: "solid",
              borderColor: actor.color === "blue" ? "rgba(59, 130, 246, 0.2)" :
                          actor.color === "purple" ? "rgba(168, 85, 247, 0.2)" :
                          actor.color === "orange" ? "rgba(249, 115, 22, 0.2)" :
                          "rgba(34, 197, 94, 0.2)",
            }}
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 + idx * 0.1 }}
            whileHover={{ scale: 1.05 }}
          >
            <actor.icon className="h-4 w-4"
              style={{
                color: actor.color === "blue" ? "rgb(37, 99, 235)" :
                      actor.color === "purple" ? "rgb(147, 51, 234)" :
                      actor.color === "orange" ? "rgb(234, 88, 12)" :
                      "rgb(22, 163, 74)",
              }}
            />
            <span className="text-sm"
              style={{
                color: actor.color === "blue" ? "rgb(37, 99, 235)" :
                      actor.color === "purple" ? "rgb(147, 51, 234)" :
                      actor.color === "orange" ? "rgb(234, 88, 12)" :
                      "rgb(22, 163, 74)",
              }}
            >{actor.label}</span>
          </motion.div>
        ))}
      </motion.div>

      {/* Workflow Timeline with Animation on Tab Change */}
      <motion.div 
        key={activeTab}
        className="mx-auto max-w-3xl bg-background/50 backdrop-blur-sm rounded-2xl border border-border p-6 md:p-8"
        initial={{ opacity: 0, x: activeTab === "listing" ? -30 : 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        {activeSteps.map((step, index) => (
          <WorkflowStep
            key={`${activeTab}-${step.stepNumber}`}
            {...step}
            index={index}
            isLast={index === activeSteps.length - 1}
          />
        ))}
      </motion.div>

      {/* Cancellation & Penalties Info */}
      <motion.div 
        className="mx-auto max-w-4xl mt-8"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <div className="text-center mb-6">
          <h4 className="text-lg font-semibold text-foreground flex items-center justify-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            İptal Koşulları ve Cezalar
          </h4>
          <p className="text-sm text-muted-foreground">Her iki tarafın hakları ve sorumlulukları</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Client Cancellation */}
          <motion.div 
            className="rounded-xl border border-border bg-card p-6"
            whileHover={{ scale: 1.02, borderColor: "hsl(var(--primary) / 0.5)" }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg text-xl"
                style={{ backgroundColor: "rgba(59, 130, 246, 0.1)" }}
              >
                👤
              </div>
              <h4 className="font-semibold text-foreground">Müvekkil İptal Koşulları</h4>
            </div>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">✓</span>
                <span>Avukat atanmadan önce: <strong className="text-foreground">Tam iade</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500 mt-0.5">⚠</span>
                <span>Kapora ödendikten sonra: <strong className="text-foreground">%20 kapora kesintisi</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500 mt-0.5">⚠</span>
                <span>Tam ödeme sonrası, 48+ saat önce: <strong className="text-foreground">%10 kesinti</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">✗</span>
                <span>24 saatten az kala: <strong className="text-foreground">%25 kesinti</strong></span>
              </li>
            </ul>
          </motion.div>

          {/* Lawyer Cancellation */}
          <motion.div 
            className="rounded-xl border border-border bg-card p-6"
            whileHover={{ scale: 1.02, borderColor: "hsl(var(--primary) / 0.5)" }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg text-xl"
                style={{ backgroundColor: "rgba(168, 85, 247, 0.1)" }}
              >
                ⚖️
              </div>
              <h4 className="font-semibold text-foreground">Avukat İptal Koşulları</h4>
            </div>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">✓</span>
                <span>Başvuru kabul edilmeden: <strong className="text-foreground">Cezasız geri çekilme</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500 mt-0.5">⚠</span>
                <span>Kapora sonrası iptal: <strong className="text-foreground">Profil puanı düşer (-1)</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500 mt-0.5">⚠</span>
                <span>Belge yüklememe: <strong className="text-foreground">Uyarı + puan düşüşü</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">✗</span>
                <span>Aylık 3+ iptal: <strong className="text-foreground">Hesap geçici askıya alma</strong></span>
              </li>
            </ul>
          </motion.div>
        </div>

        {/* Important Notes */}
        <motion.div 
          className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-start gap-3">
            <span className="text-xl">📌</span>
            <div>
              <h5 className="font-medium text-foreground mb-1">Önemli Bilgiler</h5>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Tüm ödemeler escrow sistemi ile korunur</li>
                <li>• Anlaşmazlık durumunda platform arabuluculuk yapar</li>
                <li>• İptal cezaları mağdur tarafa tazminat olarak aktarılır</li>
                <li>• Süre aşımlarında sistem otomatik işlem yapar</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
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