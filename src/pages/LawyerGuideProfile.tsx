import { useEffect, useMemo, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { VerifiedAvatar } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  downloadLawyerVCard,
  detectMobilePlatform,
  getRehberHint,
} from "@/lib/vcard";
import {
  ArrowLeft,
  Building,
  GraduationCap,
  Languages,
  MapPin,
  Mail,
  Phone,
  Download,
  CalendarClock,
  FileSearch,
  BookOpen,
  ScrollText,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

interface LawyerRow {
  id: string;
  name: string;
  slug: string | null;
  specialization: string | null;
  bar_association: string | null;
  bar_registry_number: string | null;
  university: string | null;
  foreign_languages: string[] | null;
  phone: string | null;
  profile_image: string | null;
  work_mode: string | null;
  address_city: string | null;
  address_district: string | null;
  address_full: string | null;
  office_lat: number | null;
  office_lng: number | null;
}

interface ArticleRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  category: string | null;
  published_at: string | null;
}

const LawyerGuideProfile = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [lawyer, setLawyer] = useState<LawyerRow | null>(null);
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!slug) return;
      setLoading(true);
      const { data, error } = await supabase
        .from("lawyers")
        .select(
          "id, name, slug, specialization, bar_association, bar_registry_number, university, foreign_languages, phone, profile_image, work_mode, address_city, address_district, address_full, office_lat, office_lng"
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

  const handleVCard = async () => {
    if (!lawyer) return;
    try {
      const result = await downloadLawyerVCard({
        name: lawyer.name,
        title: "Avukat",
        organization: lawyer.bar_association ?? "",
        addressFull:
          lawyer.address_full ??
          [lawyer.address_city, lawyer.address_district].filter(Boolean).join(" / "),
        photoUrl: lawyer.profile_image ?? "",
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

  const cityLine = [lawyer?.address_city, lawyer?.address_district]
    .filter(Boolean)
    .join(" / ");

  // Schema.org JSON-LD — sadece objektif bilgiler
  const jsonLd =
    lawyer && {
      "@context": "https://schema.org",
      "@type": "Attorney",
      name: lawyer.name,
      memberOf: lawyer.bar_association ?? undefined,
      alumniOf: lawyer.university ?? undefined,
      knowsLanguage: lawyer.foreign_languages ?? undefined,
      address: cityLine || undefined,
      identifier: lawyer.bar_registry_number ?? undefined,
    };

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

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Üst bar — geri */}
        <div className="border-b border-border/40">
          <div className="container max-w-4xl mx-auto px-4 py-3">
            <button
              onClick={() => navigate(-1)}
              className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Geri
            </button>
          </div>
        </div>

        {/* HERO — Paksoy benzeri minimal kurumsal */}
        <section className="container max-w-4xl mx-auto px-4 pt-16 pb-12 text-center">
          {loading ? (
            <div className="flex flex-col items-center gap-4">
              <Skeleton className="h-24 w-24 rounded-full" />
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-4 w-80" />
            </div>
          ) : (
            <>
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
              <h1 className="mt-6 text-3xl md:text-4xl font-serif tracking-tight text-foreground">
                {lawyer?.name}
              </h1>
              <p className="mt-3 text-sm text-muted-foreground">
                Avukat
                {lawyer?.bar_association ? ` · ${lawyer.bar_association}` : ""}
                {lawyer?.bar_registry_number
                  ? ` · Sicil No: ${lawyer.bar_registry_number}`
                  : ""}
              </p>
              <p className="mt-2 text-xs text-muted-foreground/80 italic max-w-xl mx-auto">
                Bu sayfa, 1136 sayılı Avukatlık Kanunu ve TBB Reklam Yasağı
                Yönetmeliği (09.08.2024) çerçevesinde yalnızca avukatın mesleki
                tanıtım bilgilerini içerir.
              </p>
            </>
          )}
        </section>

        {/* Objektif Bilgiler */}
        <section className="container max-w-4xl mx-auto px-4 py-8 border-t border-border/40">
          <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-6">
            Mesleki Bilgiler
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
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
              icon={<Languages className="h-4 w-4" />}
              label="Yabancı Diller"
              value={
                lawyer?.foreign_languages && lawyer.foreign_languages.length
                  ? lawyer.foreign_languages.join(", ")
                  : "—"
              }
            />
          </dl>
        </section>

        {/* Çalışma Alanları */}
        <section className="container max-w-4xl mx-auto px-4 py-8 border-t border-border/40">
          <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-3">
            Çalışma Alanları
          </h2>
          <div className="flex flex-wrap gap-2">
            {specializations.length === 0 ? (
              <span className="text-sm text-muted-foreground">—</span>
            ) : (
              specializations.map((s) => (
                <Badge
                  key={s}
                  variant="outline"
                  className="font-normal rounded-sm"
                >
                  {s}
                </Badge>
              ))
            )}
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground/80 italic">
            Bu liste avukatın hukuki danışmanlık verdiği alanları belirtir;
            herhangi bir uzmanlık iddiası içermez.
          </p>
        </section>

        {/* Bilgi Bankası — Makaleler */}
        <section className="container max-w-4xl mx-auto px-4 py-8 border-t border-border/40">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">
              Bilgi Bankası — Makaleler
            </h2>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </div>
          {articles.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-border/60 rounded-md">
              <p className="text-sm text-muted-foreground">
                Henüz yayımlanmış hukuki bilgilendirme makalesi yok.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border/40">
              {articles.map((a) => (
                <li key={a.id} className="py-4">
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground/80 mb-1">
                    {a.published_at
                      ? new Date(a.published_at).toLocaleDateString("tr-TR")
                      : ""}
                    {a.category ? ` · ${a.category}` : ""}
                  </div>
                  <h3 className="text-base font-medium">{a.title}</h3>
                  {a.excerpt && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                      {a.excerpt}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* İletişim & Ofis */}
        <section className="container max-w-4xl mx-auto px-4 py-8 border-t border-border/40">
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
            {(cityLine || lawyer?.address_full) && (
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <div className="text-xs text-muted-foreground">Ofis</div>
                  <div>{lawyer?.address_full || cityLine}</div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleVCard}
              className="rounded-sm"
            >
              <Download className="h-4 w-4 mr-2" /> vCard / Kartvizit
            </Button>
          </div>
        </section>

        {/* Tek CTA — Mesleki dil */}
        <section className="container max-w-4xl mx-auto px-4 py-12 border-t border-border/40">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl mx-auto">
            <Button
              variant="default"
              className="rounded-sm h-12"
              onClick={() => navigate(`/avukat-ara?lawyer=${lawyer?.id}`)}
            >
              <CalendarClock className="h-4 w-4 mr-2" />
              Dava Ön Değerlendirme Randevusu Al
            </Button>
            <Button
              variant="outline"
              className="rounded-sm h-12"
              onClick={() => navigate(`/avukat-ara?lawyer=${lawyer?.id}`)}
            >
              <FileSearch className="h-4 w-4 mr-2" />
              Dosya Analizi Talep Et
            </Button>
          </div>
        </section>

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
  <div>
    <dt className="text-[11px] uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-1.5">
      {icon} {label}
    </dt>
    <dd className="text-sm text-foreground">{value}</dd>
  </div>
);

export default LawyerGuideProfile;
