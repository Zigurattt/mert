import { useEffect, useMemo, useState, lazy, Suspense } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { VerifiedAvatar } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  downloadLawyerVCard,
  detectMobilePlatform,
  getRehberHint,
} from "@/lib/vcard";
import { generateLawyerAutoBio } from "@/lib/lawyer/autoBio";
import {
  ArrowLeft,
  Building,
  GraduationCap,
  Languages,
  MapPin,
  Phone,
  Download,
  CalendarClock,
  BookOpen,
  ScrollText,
  ChevronRight,
  FileText,
  Sparkles,
  Briefcase,
  ShieldCheck,
  Navigation,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LawyerLegalFeeDisclosure from "@/components/lawyer/LawyerLegalFeeDisclosure";

const LocationMapModal = lazy(() => import("@/components/LocationMapModal"));

interface LawyerRow {
  id: string;
  name: string;
  slug: string | null;
  specialization: string | null;
  bar_association: string | null;
  bar_registry_number: string | null;
  university: string | null;
  experience: number | null;
  foreign_languages: string[] | null;
  phone: string | null;
  profile_image: string | null;
  cv_file: string | null;
  work_mode: string | null;
  address_city: string | null;
  address_district: string | null;
  address_full: string | null;
  office_lat: number | null;
  office_lng: number | null;
  firm_name: string | null;
  firm_role: string | null;
  firm_address: string | null;
  firm_website: string | null;
}

interface ArticleRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  category: string | null;
  published_at: string | null;
}

const SEARCH_RETURN_KEY = "lawyerSearchReturnUrl";
const SEARCH_SCROLL_KEY = "lawyerSearchScroll";

const LawyerGuideProfile = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const prefersReducedMotion = useReducedMotion();
  const [lawyer, setLawyer] = useState<LawyerRow | null>(null);
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!slug) return;
      setLoading(true);
      const { data, error } = await supabase
        .from("lawyers")
        .select(
          "id, name, slug, specialization, bar_association, bar_registry_number, university, experience, foreign_languages, phone, profile_image, cv_file, work_mode, address_city, address_district, address_full, office_lat, office_lng, firm_name, firm_role, firm_address, firm_website"
        )
        .eq("slug", slug)
        .eq("approval_status", "approved")
        .eq("is_active", true)
        .maybeSingle();

      if (!active) return;
      if (error || !data) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      setLawyer(data as unknown as LawyerRow);

      const { data: arts } = await supabase
        .from("lawyer_articles")
        .select("id, title, slug, excerpt, category, published_at")
        .eq("lawyer_id", data.id)
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(20);
      if (active) setArticles((arts as ArticleRow[]) ?? []);
      setLoading(false);
    };
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  const specializations = useMemo(
    () =>
      (lawyer?.specialization ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    [lawyer]
  );

  // Otomatik biyografi — sadece yapısal verilerden, TBB Reklam Yasağı uyumlu
  const autoBioParagraphs = useMemo(() => {
    if (!lawyer) return [];
    return generateLawyerAutoBio({
      name: lawyer.name,
      barAssociation: lawyer.bar_association,
      barRegistryNumber: lawyer.bar_registry_number,
      university: lawyer.university,
      experienceYears: lawyer.experience,
      specializations,
      foreignLanguages: lawyer.foreign_languages,
      city: lawyer.address_city,
      district: lawyer.address_district,
      workMode: lawyer.work_mode,
    });
  }, [lawyer, specializations]);

  // CV signed URL
  const [cvSignedUrl, setCvSignedUrl] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    const getCvUrl = async () => {
      if (!lawyer?.cv_file) {
        setCvSignedUrl(null);
        return;
      }
      const { data } = await supabase.storage
        .from("lawyer-cvs")
        .createSignedUrl(lawyer.cv_file, 3600);
      if (active) setCvSignedUrl(data?.signedUrl ?? null);
    };
    getCvUrl();
    return () => {
      active = false;
    };
  }, [lawyer?.cv_file]);

  const handleVCard = async () => {
    if (!lawyer) return;
    try {
      const result = await downloadLawyerVCard({
        name: lawyer.name,
        title: "Avukat",
        organization: lawyer.bar_association ?? "",
        barRegistryNumber: lawyer.bar_registry_number,
        addressFull:
          lawyer.address_full ??
          [lawyer.address_city, lawyer.address_district].filter(Boolean).join(" / "),
        city: lawyer.address_city,
        district: lawyer.address_district,
        phone: lawyer.phone,
        photoUrl: lawyer.profile_image ?? "",
        // Nötr "İletişim/Rehber URL" — ticari çağrışım yok
        url:
          typeof window !== "undefined" && lawyer.slug
            ? `${window.location.origin}/rehber/${lawyer.slug}`
            : undefined,
        urlLabel: "İletişim / Rehber URL",
        note: specializations.join(", "),
      });
      const hint = getRehberHint(detectMobilePlatform());
      toast({
        title: "vCard indirildi",
        description: `${result.fileName} · ${hint}`,
      });
    } catch {
      toast({
        title: "vCard indirilemedi",
        description: "Lütfen tekrar deneyin.",
        variant: "destructive",
      });
    }
  };

  // Geri dön: önce sessionStorage, yoksa /avukat-ara
  const handleBackToSearch = () => {
    const saved = sessionStorage.getItem(SEARCH_RETURN_KEY);
    navigate(saved || "/avukat-ara");
  };

  // Şehir bazlı breadcrumb linki
  const cityHref = lawyer?.address_city
    ? `/avukat-ara?sehir=${encodeURIComponent(lawyer.address_city)}`
    : "/avukat-ara";

  const cityLine = [lawyer?.address_city, lawyer?.address_district]
    .filter(Boolean)
    .join(" / ");

  // Schema.org JSON-LD
  const jsonLd = useMemo(() => {
    if (!lawyer) return null;
    return {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Attorney",
          name: lawyer.name,
          memberOf: lawyer.bar_association ?? undefined,
          alumniOf: lawyer.university ?? undefined,
          knowsLanguage: lawyer.foreign_languages ?? undefined,
          address: cityLine || undefined,
          identifier: lawyer.bar_registry_number ?? undefined,
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Anasayfa", item: `${window.location.origin}/` },
            { "@type": "ListItem", position: 2, name: "Avukat Rehberi", item: `${window.location.origin}/avukat-ara` },
            ...(lawyer.address_city
              ? [{ "@type": "ListItem", position: 3, name: `${lawyer.address_city} Avukatları`, item: `${window.location.origin}${cityHref}` }]
              : []),
            {
              "@type": "ListItem",
              position: lawyer.address_city ? 4 : 3,
              name: `Av. ${lawyer.name}`,
              item: `${window.location.origin}/rehber/${slug}`,
            },
          ],
        },
      ],
    };
  }, [lawyer, cityLine, cityHref, slug]);

  const pageTitle = lawyer
    ? `${lawyer.name} — Avukat Rehber Profili`
    : "Avukat Rehber Profili";
  const metaDesc = lawyer
    ? `${lawyer.name}, ${lawyer.bar_association ?? ""} kayıtlı avukat. Çalışma alanları: ${specializations.join(", ")}.`.slice(0, 160)
    : "TBB Reklam Yasağı Yönetmeliği uyumlu avukat rehber sayfası.";

  // SEO meta — document head'e enjekte et
  useEffect(() => {
    if (!lawyer) return;
    document.title = pageTitle;
    const setMeta = (name: string, content: string) => {
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("name", name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };
    setMeta("description", metaDesc);
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", `${window.location.origin}/rehber/${slug}`);
    let ld = document.getElementById("lawyer-jsonld");
    if (jsonLd) {
      if (!ld) {
        ld = document.createElement("script");
        ld.setAttribute("type", "application/ld+json");
        ld.id = "lawyer-jsonld";
        document.head.appendChild(ld);
      }
      ld.textContent = JSON.stringify(jsonLd);
    }
    return () => {
      document.getElementById("lawyer-jsonld")?.remove();
    };
  }, [lawyer, pageTitle, metaDesc, slug, jsonLd]);

  // Animasyon yardımcıları (reduced-motion duyarlı)
  const fadeInUp = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 16 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-80px" },
        transition: { duration: 0.5, ease: "easeOut" as const },
      };

  if (notFound) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container max-w-3xl mx-auto py-24 text-center">
          <h1 className="text-2xl font-serif mb-3">Profil bulunamadı</h1>
          <p className="text-muted-foreground mb-6">
            Aradığınız avukat rehber sayfası mevcut değil veya kaldırılmış olabilir.
          </p>
          <Button asChild variant="outline">
            <Link to="/avukat-ara">
              <ArrowLeft className="h-4 w-4 mr-2" /> Avukat Aramaya Dön
            </Link>
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      {/* STICKY ÜST BAR — Breadcrumb + Aksiyonlar */}
      <div className="sticky top-16 z-30 border-b border-border/40 bg-background/85 backdrop-blur-md">
        <div className="container max-w-5xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
          {/* Breadcrumb */}
          <nav
            aria-label="breadcrumb"
            className="flex items-center gap-1 text-[11px] sm:text-xs text-muted-foreground min-w-0 overflow-hidden"
          >
            <Link to="/" className="hover:text-foreground transition-colors shrink-0">
              Anasayfa
            </Link>
            <ChevronRight className="h-3 w-3 shrink-0 opacity-50" />
            <Link to="/avukat-ara" className="hover:text-foreground transition-colors shrink-0">
              Avukat Rehberi
            </Link>
            {lawyer?.address_city && (
              <>
                <ChevronRight className="h-3 w-3 shrink-0 opacity-50" />
                <Link
                  to={cityHref}
                  className="hover:text-foreground transition-colors shrink-0 hidden sm:inline"
                >
                  {lawyer.address_city} Avukatları
                </Link>
              </>
            )}
            <ChevronRight className="h-3 w-3 shrink-0 opacity-50 hidden sm:inline" />
            <span className="text-foreground font-medium truncate hidden sm:inline">
              Av. {lawyer?.name ?? ""}
            </span>
          </nav>

          {/* Aksiyon butonları */}
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBackToSearch}
              className="h-8 text-xs gap-1.5 hidden sm:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Aramaya Dön
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => navigate(`/avukat-ara?lawyer=${lawyer?.id}`)}
              className="h-8 text-xs gap-1.5 rounded-sm"
              title="2026 AAÜT referansı ile ön değerlendirme randevusu"
            >
              <CalendarClock className="h-3.5 w-3.5" />
              <span className="hidden xs:inline">Strateji Görüşmesi</span>
              <span className="xs:hidden">Randevu</span>
            </Button>
          </div>
        </div>
      </div>

      <main className="flex-1">
        {/* HERO — modern, gradient backdrop, animasyonlu */}
        <section className="relative overflow-hidden">
          {/* Dekoratif gradient arka plan */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
          >
            <div className="absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-primary/5 via-primary/[0.02] to-transparent" />
            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[680px] h-[680px] rounded-full bg-primary/[0.04] blur-3xl" />
            <div className="absolute inset-0 opacity-[0.035] [background-image:radial-gradient(hsl(var(--foreground))_1px,transparent_1px)] [background-size:22px_22px]" />
          </div>

          <div className="container max-w-4xl mx-auto px-4 pt-16 pb-12 text-center">
            {loading ? (
              <div className="flex flex-col items-center gap-4">
                <Skeleton className="h-28 w-28 rounded-full" />
                <Skeleton className="h-9 w-72" />
                <Skeleton className="h-4 w-80" />
              </div>
            ) : (
              <>
                {/* Doğrulama rozeti */}
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/20 bg-primary/5 text-[11px] font-medium text-primary mb-6"
                >
                  <ShieldCheck className="h-3 w-3" />
                  TBB Doğrulanmış Avukat Profili
                </motion.div>

                {/* Avatar — yumuşak halka + giriş animasyonu */}
                <motion.div
                  initial={prefersReducedMotion ? false : { scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.55, ease: "easeOut" }}
                  className="relative inline-block"
                >
                  <div className="absolute inset-0 -m-2 rounded-full bg-gradient-to-tr from-primary/20 via-primary/5 to-transparent blur-md animate-pulse" />
                  <div className="relative rounded-full p-1 bg-gradient-to-tr from-primary/30 via-border to-transparent">
                    <div className="rounded-full bg-background p-1">
                      <VerifiedAvatar
                        src={lawyer?.profile_image ?? ""}
                        alt={lawyer?.name ?? ""}
                        fallback={
                          lawyer?.name
                            ?.split(" ")
                            .map((n) => n[0])
                            .slice(0, 2)
                            .join("") ?? "AV"
                        }
                        isVerified
                        name={lawyer?.name ?? ""}
                        size="lg"
                        className="mx-auto"
                      />
                    </div>
                  </div>
                </motion.div>

                <motion.h1
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="mt-6 text-3xl md:text-5xl font-serif tracking-tight text-foreground"
                >
                  Av. {lawyer?.name}
                </motion.h1>

                {/* Meta chips */}
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs"
                >
                  {lawyer?.bar_association && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted/60 text-muted-foreground border border-border/50">
                      <Building className="h-3 w-3" />
                      {lawyer.bar_association}
                    </span>
                  )}
                  {lawyer?.bar_registry_number && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted/60 text-muted-foreground border border-border/50">
                      <ScrollText className="h-3 w-3" />
                      Sicil {lawyer.bar_registry_number}
                    </span>
                  )}
                  {typeof lawyer?.experience === "number" && lawyer.experience > 0 && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted/60 text-muted-foreground border border-border/50">
                      <Briefcase className="h-3 w-3" />
                      {lawyer.experience} yıl kıdem
                    </span>
                  )}
                  {lawyer?.address_city && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted/60 text-muted-foreground border border-border/50">
                      <MapPin className="h-3 w-3" />
                      {lawyer.address_city}
                    </span>
                  )}
                </motion.div>

                <motion.p
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="mt-6 text-xs text-muted-foreground/80 italic max-w-xl mx-auto"
                >
                  Bu sayfa, 1136 sayılı Avukatlık Kanunu ve TBB Reklam Yasağı
                  Yönetmeliği (09.08.2024) çerçevesinde yalnızca avukatın
                  mesleki tanıtım bilgilerini içerir.
                </motion.p>
              </>
            )}
          </div>
        </section>

        {/* OTOMATİK BİYOGRAFİ — yapısal verilerden üretildi, avukat yazmaz */}
        {!loading && autoBioParagraphs.length > 0 && (
          <motion.section
            {...fadeInUp}
            className="container max-w-4xl mx-auto px-4 py-10"
          >
            <div className="relative rounded-2xl border border-border/60 bg-gradient-to-br from-card via-card to-muted/20 p-6 md:p-8 overflow-hidden">
              {/* Dekoratif köşe parıltısı */}
              <div
                aria-hidden="true"
                className="absolute -top-20 -right-20 w-60 h-60 rounded-full bg-primary/[0.06] blur-3xl"
              />
              <div className="relative">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-primary/10 text-primary">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-sm font-semibold text-foreground leading-none">
                        Mesleki Özgeçmiş
                      </h2>
                      <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1">
                        Otomatik · Yapısal Verilerden Üretildi
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-[10px] font-normal rounded-sm hidden sm:inline-flex"
                  >
                    TBB Uyumlu
                  </Badge>
                </div>

                <div className="space-y-3.5 text-[15px] leading-relaxed text-foreground/90">
                  {autoBioParagraphs.map((p, i) => (
                    <motion.p
                      key={i}
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: 8 }
                      }
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{ duration: 0.4, delay: i * 0.08 }}
                      className={
                        i === autoBioParagraphs.length - 1
                          ? "text-[11px] leading-relaxed text-muted-foreground/80 italic pt-2 border-t border-border/40 mt-4"
                          : ""
                      }
                    >
                      {p}
                    </motion.p>
                  ))}
                </div>
              </div>
            </div>
          </motion.section>
        )}

        {/* Mesleki Bilgiler */}
        <motion.section
          {...fadeInUp}
          className="container max-w-4xl mx-auto px-4 py-8 border-t border-border/40"
        >
          <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-6">
            Mesleki Bilgiler
          </h2>
          <dl className="grid grid-cols-2 lg:grid-cols-5 gap-6">
            <InfoBlock
              icon={<Building className="h-4 w-4" />}
              label="Baro"
              value={lawyer?.bar_association ?? "—"}
            />
            <InfoBlock
              icon={<ScrollText className="h-4 w-4" />}
              label="Sicil No"
              value={lawyer?.bar_registry_number ?? "—"}
            />
            <InfoBlock
              icon={<GraduationCap className="h-4 w-4" />}
              label="Mezuniyet"
              value={lawyer?.university ?? "—"}
            />
            <InfoBlock
              icon={<Briefcase className="h-4 w-4" />}
              label="Mesleki Kıdem"
              value={
                typeof lawyer?.experience === "number" && lawyer.experience > 0
                  ? `${lawyer.experience} yıl`
                  : "—"
              }
            />
            <InfoBlock
              icon={<Languages className="h-4 w-4" />}
              label="Yabancı Diller"
              value={
                lawyer?.foreign_languages && lawyer.foreign_languages.length
                  ? lawyer.foreign_languages.join(", ")
                  : "—"
              }
            />
          </dl>
        </motion.section>

        {/* Bağlı Olduğu Büro — yalnızca firma adı doluysa göster */}
        {lawyer?.firm_name && (
          <motion.section
            {...fadeInUp}
            className="container max-w-4xl mx-auto px-4 py-8 border-t border-border/40"
          >
            <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-4">
              Bağlı Olduğu Büro
            </h2>
            <div className="rounded-lg border border-border/60 bg-muted/20 p-5 space-y-3">
              <div className="flex items-start gap-3">
                <Building className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="text-base font-semibold text-foreground">
                      {lawyer.firm_name}
                    </span>
                    {lawyer.firm_role && (
                      <span className="text-xs text-muted-foreground">
                        — {lawyer.firm_role}
                      </span>
                    )}
                  </div>
                  {lawyer.firm_address && (
                    <p className="text-sm text-muted-foreground mt-1.5 flex items-start gap-1.5">
                      <MapPin className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                      {lawyer.firm_address}
                    </p>
                  )}
                  {lawyer.firm_website && (
                    <a
                      href={lawyer.firm_website.startsWith("http") ? lawyer.firm_website : `https://${lawyer.firm_website}`}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="text-sm text-primary hover:underline mt-1.5 inline-flex items-center gap-1"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      {lawyer.firm_website.replace(/^https?:\/\//, "")}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </motion.section>
        )}

        {/* Çalışma Alanları — özet etiketler */}
        <motion.section
          {...fadeInUp}
          className="container max-w-4xl mx-auto px-4 py-8 border-t border-border/40"
        >
          <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-3">
            Çalışma Alanları
          </h2>
          <div className="flex flex-wrap gap-2">
            {specializations.length === 0 ? (
              <span className="text-sm text-muted-foreground">—</span>
            ) : (
              specializations.map((s, i) => (
                <motion.div
                  key={s}
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                >
                  <Badge
                    variant="outline"
                    className="font-normal rounded-sm hover:border-primary/40 hover:bg-primary/5 transition-colors cursor-default"
                  >
                    {s}
                  </Badge>
                </motion.div>
              ))
            )}
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground/80 italic">
            Bu liste avukatın hukuki danışmanlık verdiği alanları belirtir;
            herhangi bir uzmanlık iddiası içermez.
          </p>
        </motion.section>

        {/* Yasal Asgari Ücret Bilgilendirmesi (TBB 2026 AAÜT) */}
        {!loading && (
          <LawyerLegalFeeDisclosure specializations={specializations} />
        )}

        {/* Bilgi Bankası */}
        <motion.section
          {...fadeInUp}
          className="container max-w-4xl mx-auto px-4 py-8 border-t border-border/40"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">
              Bilgi Bankası — Hukuki Bilgilendirme Makaleleri
            </h2>
            <BookOpen className="h-4 w-4 text-muted-foreground animate-[pulse_3s_ease-in-out_infinite]" />
          </div>
          {articles.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-border/60 rounded-md bg-muted/20">
              <BookOpen className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                Bu avukat henüz hukuki bilgilendirme makalesi yayımlamamıştır.
              </p>
              <p className="text-[11px] text-muted-foreground mt-1.5 italic">
                Makaleler avukatın kendi beyanına dayanır; platform içerik üretmez.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border/40">
              {articles.map((a, i) => (
                <motion.li
                  key={a.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, x: -8 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: i * 0.05 }}
                  className="group py-4 pl-3 -ml-3 border-l-2 border-l-transparent hover:border-l-primary/40 hover:bg-muted/20 hover:translate-x-1 transition-all cursor-pointer rounded-r-sm"
                >
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground/80 mb-1">
                    {a.published_at
                      ? new Date(a.published_at).toLocaleDateString("tr-TR")
                      : ""}
                    {a.category ? ` · ${a.category}` : ""}
                  </div>
                  <h3 className="text-base font-medium group-hover:text-primary transition-colors">
                    {a.title}
                  </h3>
                  {a.excerpt && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                      {a.excerpt}
                    </p>
                  )}
                </motion.li>
              ))}
            </ul>
          )}
        </motion.section>

        {/* İletişim */}
        <motion.section
          {...fadeInUp}
          className="container max-w-4xl mx-auto px-4 py-8 border-t border-border/40"
        >
          <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-6">
            İletişim
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            {lawyer?.phone && (
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <div className="text-xs text-muted-foreground">Telefon</div>
                  <div>{lawyer.phone}</div>
                </div>
              </div>
            )}
            {(cityLine || lawyer?.address_full) && (() => {
              const hasMapLocation =
                typeof lawyer?.office_lat === "number" &&
                typeof lawyer?.office_lng === "number";
              const addressText = lawyer?.address_full || cityLine;
              return (
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-muted-foreground flex items-center justify-between gap-2">
                      <span>Ofis Konumu</span>
                      {hasMapLocation && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary uppercase tracking-wider">
                          <Navigation className="h-2.5 w-2.5" />
                          Haritada Aç
                        </span>
                      )}
                    </div>
                    {hasMapLocation ? (
                      <button
                        type="button"
                        onClick={() => setIsMapOpen(true)}
                        className="group mt-1 w-full text-left rounded-md border border-primary/30 bg-primary/[0.04] hover:bg-primary/10 hover:border-primary/50 transition-all px-3 py-2 flex items-center justify-between gap-2 cursor-pointer"
                        title="Avukatın belirlediği ofis konumunu haritada görüntüleyin ve rota alın"
                      >
                        <span className="text-foreground truncate">
                          {addressText}
                        </span>
                        <Navigation className="h-3.5 w-3.5 text-primary shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </button>
                    ) : (
                      <div className="mt-1">{addressText}</div>
                    )}
                    <p className="text-[10px] text-muted-foreground italic mt-1.5">
                      {hasMapLocation
                        ? "Adrese tıklayarak yol tarifi alabilirsiniz."
                        : "Konum bilgisi avukat tarafından henüz işaretlenmemiş."}
                    </p>
                  </div>
                </div>
              );
            })()}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleVCard}
              className="rounded-sm"
              title="Kişi kartını telefon rehberine indir (TBB beyaz liste alanlarıyla sınırlı)"
            >
              <Download className="h-4 w-4 mr-2" /> vCard / Kartvizit
            </Button>
            {cvSignedUrl && (
              <Button
                variant="outline"
                size="sm"
                asChild
                className="rounded-sm"
              >
                <a href={cvSignedUrl} target="_blank" rel="noopener noreferrer">
                  <FileText className="h-4 w-4 mr-2" /> Mesleki Özgeçmiş (CV)
                </a>
              </Button>
            )}
          </div>
          <p className="mt-3 text-[10.5px] text-muted-foreground italic">
            vCard yalnızca TBB Reklam Yasağı m.10/2 beyaz listesindeki bilgileri
            (avukatlık unvanı, ad-soyad, akademik unvan, baro/TBB sicil no, büro
            adresi, telefon-faks, e-posta, vergi dairesi/sicil no, nötr iletişim
            URL'i) içerir; logo, sıfat veya üstünlük ifadesi içermez.
          </p>
        </motion.section>

        {/* Tek CTA — Bilgilendirme + Mahsup vurgusu */}
        <motion.section
          {...fadeInUp}
          className="container max-w-4xl mx-auto px-4 py-12 border-t border-border/40"
        >
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <h3 className="text-lg font-serif text-foreground">
              Bu avukatla çalışmak için
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Tüm görüşmeler <strong>Dava Ön Değerlendirme Randevusu</strong>
              {" "}olarak başlar. Ücret, 2026 TBB AAÜT asgari tarifesi üzerinden
              hesaplanır ve dava açılması halinde toplam vekâlet ücretinden
              <strong> mahsup edilebilir</strong> (1136 sk. m.164).
            </p>
            <Button
              variant="default"
              className="rounded-sm h-12 px-8"
              onClick={() => navigate(`/avukat-ara?lawyer=${lawyer?.id}`)}
            >
              <CalendarClock className="h-4 w-4 mr-2" />
              Dava Ön Değerlendirme Randevusu Al
            </Button>
          </div>
        </motion.section>

        {/* Yasal dipnot */}
        <section className="container max-w-4xl mx-auto px-4 pb-16">
          <div className="text-[11px] leading-relaxed text-muted-foreground/80 border-t border-border/40 pt-6 italic">
            Bu sayfa, 1136 sayılı Avukatlık Kanunu ve Türkiye Barolar Birliği
            Reklam Yasağı Yönetmeliği (09.08.2024) çerçevesinde yalnızca
            avukatın mesleki tanıtım bilgilerini içerir. İçerik avukatın kendi
            beyanına dayanır; platform 5651 sayılı Kanun kapsamında{" "}
            <strong>Yer Sağlayıcı</strong> sıfatıyla yer almakta olup, hukuki
            hizmet sunmaz, aracılık etmez veya iş yönlendirmesi yapmaz.
            Karşılaştırmalı sıralama, müvekkil yorumu, yıldız puanı, başarı
            oranı ve iş hacmi bilgisi içermez.
          </div>
        </section>
      </main>

      <Footer />

      {/* Konum Haritası — yalnızca koordinat varsa lazy yüklenir */}
      {lawyer?.office_lat != null && lawyer?.office_lng != null && (
        <Suspense fallback={null}>
          <LocationMapModal
            isOpen={isMapOpen}
            onClose={() => setIsMapOpen(false)}
            lawyerName={`Av. ${lawyer.name}`}
            officeLat={lawyer.office_lat}
            officeLng={lawyer.office_lng}
            addressText={lawyer.address_full || cityLine || ""}
          />
        </Suspense>
      )}
    </div>
  );
};

const InfoBlock = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) => (
  <div className="group border-l-2 border-l-transparent hover:border-l-primary/40 pl-3 -ml-3 transition-colors">
    <dt className="text-[11px] uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-1.5">
      {icon} {label}
    </dt>
    <dd className="text-sm text-foreground group-hover:text-primary transition-colors">
      {value}
    </dd>
  </div>
);

export default LawyerGuideProfile;
