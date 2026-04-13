"use client";

import { useEffect, useRef, useState } from "react";
import { Cookie, X, ChevronDown, ChevronUp, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

type Prefs = {
  necessary: boolean;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
};

const CONSENT_EXPIRY_DAYS = 365;

const isConsentExpired = (): boolean => {
  const timestamp = localStorage.getItem("cookie-consent-timestamp");
  if (!timestamp) return true;
  const consentDate = new Date(timestamp);
  const now = new Date();
  const diffDays = (now.getTime() - consentDate.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays >= CONSENT_EXPIRY_DAYS;
};

const recordConsentToSupabase = async (prefs: Prefs, accepted: boolean) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const consentTypes = [
      { type: "cookie_necessary", given: true },
      { type: "cookie_functional", given: accepted && prefs.functional },
      { type: "cookie_analytics", given: accepted && prefs.analytics },
      { type: "cookie_marketing", given: accepted && prefs.marketing },
    ];

    const records = consentTypes.map((c) => ({
      user_id: user.id,
      consent_type: c.type,
      consent_given: c.given,
      consent_version: "2.0",
      user_agent: navigator.userAgent,
    }));

    await supabase.from("kvkk_consent_logs").insert(records);
  } catch {
    // Silent fail — consent is still stored in localStorage
  }
};

const CookiePanel = () => {
  const [visible, setVisible] = useState(false);
  const [render, setRender] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>({
    necessary: true,
    functional: true,
    analytics: true,
    marketing: true,
  });

  const prefsRef = useRef<HTMLDivElement>(null);
  const [prefsHeight, setPrefsHeight] = useState(0);

  useEffect(() => {
    const stored = localStorage.getItem("cookie-consent");
    if (!stored || isConsentExpired()) {
      // Clear expired consent
      if (stored && isConsentExpired()) {
        localStorage.removeItem("cookie-consent");
        localStorage.removeItem("cookie-preferences");
        localStorage.removeItem("cookie-consent-timestamp");
      }
      setRender(true);
      requestAnimationFrame(() => setVisible(true));
    }

    const storedPrefs = localStorage.getItem("cookie-preferences");
    if (storedPrefs) {
      try {
        const parsed = JSON.parse(storedPrefs) as Prefs;
        setPrefs({ ...parsed, necessary: true });
      } catch {}
    }
  }, []);

  useEffect(() => {
    if (showPrefs && prefsRef.current) {
      setPrefsHeight(prefsRef.current.scrollHeight);
    } else {
      setPrefsHeight(0);
    }
  }, [showPrefs, prefs]);

  const closeWithExit = (action: "accept" | "reject" | "dismiss") => {
    if (action === "accept") {
      localStorage.setItem("cookie-consent", "true");
      localStorage.setItem("cookie-preferences", JSON.stringify(prefs));
      localStorage.setItem("cookie-consent-timestamp", new Date().toISOString());
      recordConsentToSupabase(prefs, true);
    } else if (action === "reject") {
      const rejectedPrefs: Prefs = {
        necessary: true,
        functional: false,
        analytics: false,
        marketing: false,
      };
      localStorage.setItem("cookie-consent", "rejected");
      localStorage.setItem("cookie-preferences", JSON.stringify(rejectedPrefs));
      localStorage.setItem("cookie-consent-timestamp", new Date().toISOString());
      recordConsentToSupabase(rejectedPrefs, false);
    }
    setVisible(false);
    setTimeout(() => setRender(false), 300);
  };

  const savePreferences = () => {
    localStorage.setItem("cookie-preferences", JSON.stringify(prefs));
    localStorage.setItem("cookie-consent", "true");
    localStorage.setItem("cookie-consent-timestamp", new Date().toISOString());
    recordConsentToSupabase(prefs, true);
    setShowPrefs(false);
    setVisible(false);
    setTimeout(() => setRender(false), 300);
  };

  if (!render) return null;

  const PrefRow = ({
    title,
    desc,
    field,
    locked,
  }: {
    title: string;
    desc: string;
    field: keyof Prefs;
    locked?: boolean;
  }) => (
    <div className="flex items-start gap-3 py-2">
      <button
        type="button"
        onClick={() => !locked && setPrefs((p) => ({ ...p, [field]: !p[field] }))}
        className={cn(
          "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded border transition-colors",
          locked
            ? "bg-muted text-muted-foreground border-border cursor-not-allowed"
            : "bg-background border-border hover:bg-accent cursor-pointer",
          prefs[field] && !locked && "bg-primary border-primary text-primary-foreground"
        )}
        aria-pressed={prefs[field]}
        aria-label={`${title} çerez tercihi`}
      >
        {prefs[field] && <Check className="size-3" />}
      </button>

      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-foreground">
          {title}{" "}
          {locked && (
            <span className="text-xs text-muted-foreground font-normal">(zorunlu)</span>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{desc}</p>
      </div>
    </div>
  );

  return (
    <div
      className={cn(
        "fixed bottom-4 right-4 z-[9999] w-[calc(100vw-2rem)] max-w-sm transition-all duration-300",
        visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      )}
    >
      <div className="rounded-xl border border-border bg-background/95 backdrop-blur-md shadow-xl p-4">
        {/* Header */}
        <div className="flex items-center gap-2 mb-2">
          <div className="inline-flex size-8 items-center justify-center rounded-lg bg-primary/10">
            <Cookie className="size-4 text-primary" />
          </div>
          <h3 className="text-sm font-semibold text-foreground">Çerez Tercihleriniz</h3>
          <button
            type="button"
            onClick={() => closeWithExit("dismiss")}
            className="ml-auto inline-flex size-7 items-center justify-center rounded-md hover:bg-accent cursor-pointer transition-colors"
            aria-label="Çerez bannerını kapat"
          >
            <X className="size-4 text-muted-foreground" />
          </button>
        </div>

        {/* Message */}
        <p className="text-xs text-muted-foreground leading-relaxed mb-3">
          Deneyiminizi iyileştirmek ve güvenliğinizi sağlamak için çerezler kullanıyoruz. 
          Tercihleriniz <strong>12 ay</strong> süreyle saklanır.{" "}
          <a
            href="/gizlilik-politikasi"
            className="underline underline-offset-2 text-primary hover:text-primary/80"
          >
            Gizlilik Politikası
          </a>
          ,{" "}
          <a
            href="/cerez-politikasi"
            className="underline underline-offset-2 text-primary hover:text-primary/80"
          >
            Çerez Politikası
          </a>{" "}
          ve{" "}
          <a
            href="/kullanim-sozlesmesi"
            className="underline underline-offset-2 text-primary hover:text-primary/80"
          >
            Kullanım Sözleşmesi
          </a>
          .
        </p>

        {/* Actions — Accept & Reject equal visibility */}
        <div className="flex items-center gap-2 mb-1">
          <button
            type="button"
            onClick={() => setShowPrefs((p) => !p)}
            className={cn(
              "px-3 py-1.5 rounded-md border border-border/70 cursor-pointer",
              "bg-muted text-muted-foreground text-xs",
              "hover:bg-muted/80 transition-colors flex items-center gap-1"
            )}
            aria-expanded={showPrefs}
          >
            Özelleştir
            {showPrefs ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
          </button>

          <button
            type="button"
            onClick={() => closeWithExit("reject")}
            className={cn(
              "px-3 py-1.5 rounded-md text-xs cursor-pointer font-medium",
              "bg-secondary text-secondary-foreground",
              "hover:bg-secondary/80 transition-colors"
            )}
          >
            Tümünü Reddet
          </button>

          <button
            type="button"
            onClick={() => closeWithExit("accept")}
            className={cn(
              "px-3 py-1.5 rounded-md text-xs cursor-pointer font-medium",
              "bg-primary text-primary-foreground",
              "hover:bg-primary/90 transition-colors"
            )}
          >
            Tümünü Kabul Et
          </button>
        </div>

        {/* Preferences */}
        <div
          ref={prefsRef}
          style={{ 
            maxHeight: showPrefs ? prefsHeight : 0, 
            opacity: showPrefs ? 1 : 0,
            overflow: "hidden", 
            transition: "max-height 0.35s ease, opacity 0.25s ease" 
          }}
        >
          <div className="pt-3 border-t border-border mt-3 space-y-1">
            <PrefRow
              title="Zorunlu Çerezler"
              desc="Oturum yönetimi, güvenlik (CSRF/XSS), KVKK onay kaydı ve Supabase kimlik doğrulama. Bu çerezler olmadan platform çalışmaz. Saklama: Oturum süresi."
              field="necessary"
              locked
            />
            <PrefRow
              title="İşlevsel Çerezler"
              desc="Dil tercihi, tema ayarı (açık/koyu mod), arama filtreleri gibi kişiselleştirme verileri. Saklama: 12 ay."
              field="functional"
            />
            <PrefRow
              title="Analitik Çerezler"
              desc="Sentry hata izleme, sayfa performansı ölçümü ve anonim kullanım istatistikleri. Kişisel veri toplamaz. Saklama: 13 ay."
              field="analytics"
            />
            <PrefRow
              title="Pazarlama Çerezleri"
              desc="Kişiselleştirilmiş avukat önerileri ve platform içi bildirimler. Üçüncü taraflara veri paylaşılmaz. Saklama: 12 ay."
              field="marketing"
            />

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowPrefs(false)}
                className="px-2.5 py-1 rounded-md border border-border bg-muted text-muted-foreground text-xs hover:bg-muted/80 cursor-pointer transition-colors"
              >
                İptal
              </button>
              <button
                type="button"
                onClick={savePreferences}
                className="px-2.5 py-1 rounded-md bg-primary text-primary-foreground text-xs hover:bg-primary/90 cursor-pointer transition-colors"
              >
                Tercihleri Kaydet
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export { CookiePanel };
