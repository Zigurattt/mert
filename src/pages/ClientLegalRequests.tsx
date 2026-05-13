// Hukuki Danışmanlık Talepleri — eski "Strateji Görüşmesi Talepleri" ve
// "Stratejik Görüşmelerim" sayfalarını TBB-uyumlu tek sayfada birleştirir.
// Üst chip filtresi: Tümü · Talepler · Stratejik Görüşmeler.
// Mevcut iki sayfayı aynı tasarım dilinde sekmeli olarak gösterir.
import { useState } from "react";
import { Briefcase, Send, Sparkles, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { SegmentedNav, type SegmentedNavItem } from "@/components/ui/segmented-nav";
import { motion, AnimatePresence } from "framer-motion";
import ClientMyRequests from "./ClientMyRequests";
import ClientStrategySessions from "./ClientStrategySessions";

const ClientLegalRequests = () => {
  const [tab, setTab] = useState<"requests" | "sessions">("requests");

  const items: SegmentedNavItem[] = [
    { value: "requests", label: "Bekleyen Talepler", icon: <Send className="h-4 w-4" /> },
    { value: "sessions", label: "Stratejik Görüşmeler", icon: <Sparkles className="h-4 w-4" /> },
  ];

  return (
    <div className="container mx-auto px-4 pt-6 pb-24 lg:pb-12">
      <div className="max-w-5xl mx-auto">
        <header className="mb-5">
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-primary" />
            Hukuki Danışmanlık Taleplerim
          </h1>
          <p className="text-muted-foreground text-sm mt-1.5 max-w-3xl">
            Avukatlara ilettiğiniz danışmanlık talepleri ve ücretli stratejik görüşmeleriniz tek
            ekranda. Vekâlet ilişkisi yalnızca sizin ve avukatınızın AAÜT çerçevesinde
            karşılıklı onayıyla kurulur.
          </p>
        </header>

        <Alert className="mb-5 border-primary/30 bg-primary/5">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <AlertDescription className="text-xs leading-relaxed">
            Talepleriniz hiçbir zaman kamuya açık bir “iş havuzunda” yer almaz. Avukatlar size
            teklif veremez, başvuramaz veya pazarlık yapamaz; yalnızca gönderdiğiniz bireysel
            talebi <strong>Kabul</strong> ya da <strong>Reddedebilir</strong>.
          </AlertDescription>
        </Alert>

        <SegmentedNav
          id="client-legal-requests"
          items={items}
          value={tab}
          onValueChange={(v) => setTab(v as "requests" | "sessions")}
          className="mb-2"
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            {tab === "requests" ? <ClientMyRequests /> : <ClientStrategySessions />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ClientLegalRequests;
