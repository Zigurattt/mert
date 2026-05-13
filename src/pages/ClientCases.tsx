import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Scale, FileText, Sparkles } from "lucide-react";
import { SegmentedNav, type SegmentedNavItem } from "@/components/ui/segmented-nav";
import { CaseTracker } from "@/components/DashboardExtensions";
import CaseListings from "@/components/CaseListings";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Hukuki Süreçlerim — sadeleştirilmiş 3 sekme.
 * Eski 6 üst tab (hearings/tasks/notes/timeline), bir davaya özgü detay
 * olduklarından üst seviyeden kaldırıldı; "Aktif Davalarım" kartlarına
 * tıklayınca dava detayında drill-down olarak görünüyor.
 */
const ClientCases = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Backward compat: eski tab anahtarlarını yenisine yönlendir.
  const aliasMap: Record<string, string> = {
    aktif: "aktif",
    ilanlarim: "ilanlarim",
    hearings: "aktif",
    tasks: "aktif",
    notes: "aktif",
    timeline: "aktif",
    strateji: "strateji",
  };
  const initial = aliasMap[searchParams.get("tab") || "aktif"] || "aktif";
  const [tab, setTab] = useState(initial);

  useEffect(() => {
    const t = searchParams.get("tab");
    const mapped = t ? aliasMap[t] || "aktif" : "aktif";
    if (mapped !== tab) setTab(mapped);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleChange = (val: string) => {
    setTab(val);
    setSearchParams(val === "aktif" ? {} : { tab: val });
  };

  const items: SegmentedNavItem[] = [
    { value: "aktif", label: "Aktif Davalarım", icon: <Scale className="h-4 w-4" /> },
    { value: "ilanlarim", label: "Talep & Ön Değerlendirmeler", icon: <FileText className="h-4 w-4" /> },
    { value: "strateji", label: "Stratejik Görüşmelerim", icon: <Sparkles className="h-4 w-4" /> },
  ];

  return (
    <div className="container mx-auto px-4 pt-6 pb-24 lg:pb-8">
      <div className="max-w-5xl mx-auto">
        <section className="mb-5">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-1.5 flex items-center gap-2">
            <Scale className="w-6 h-6 text-primary" />
            Hukuki Süreçlerim
          </h1>
          <p className="text-muted-foreground text-sm">
            Talepleriniz, ön değerlendirmeler ve aktif davalarınız tek yerde.
            Duruşmalar, görevler, notlar ve zaman çizelgesi her dava kartının içindedir.
          </p>
        </section>

        <SegmentedNav
          id="client-matters"
          items={items}
          value={tab}
          onValueChange={handleChange}
          className="mb-6"
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            {tab === "aktif" && <CaseTracker />}
            {tab === "ilanlarim" && <CaseListings userType="client" />}
            {tab === "strateji" && (
              <div className="rounded-lg border bg-muted/20 p-8 text-center">
                <Sparkles className="w-10 h-10 text-primary/60 mx-auto mb-3" />
                <h3 className="text-base font-semibold mb-1">Hukuki Danışmanlık Taleplerim</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Tüm danışmanlık talepleriniz ve stratejik görüşmeleriniz tek sayfada birleştirildi.
                </p>
                <a
                  href="/musvekkil-hukuki-talepler"
                  className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
                >
                  Hukuki danışmanlık taleplerime git →
                </a>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ClientCases;
