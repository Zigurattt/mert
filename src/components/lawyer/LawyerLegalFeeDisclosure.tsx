/**
 * Çalışma Alanları ve 2026 Yasal Asgari Ücret Bilgilendirmesi
 *
 * Avukat profil sayfasında, TBB Reklam Yasağı'na (09.08.2024) uyumlu
 * şekilde "fiyat listesi" değil "resmi tarife bilgilendirmesi" olarak
 * sunulan hizmet/ücret bölümü.
 *
 * Kurallar:
 *  - Başlık: "Fiyat" / "Hizmet" değil, "Yasal Asgari Ücret Bilgilendirmesi"
 *  - Etiket: "Avukat Ücreti" değil, "TBB 2026 AAÜT Yasal Asgari Alt Sınırı"
 *  - Her alan için 1-2 cümle hukuk okuryazarlığı bilgisi
 *  - Mahsup notu zorunludur (1136 sk. m.164)
 *  - Yıldız, puan, başarı oranı, müvekkil sayısı ASLA yer almaz.
 */

import { motion, useReducedMotion } from "framer-motion";
import { Scale, Gavel, Info, FileCheck2, Landmark } from "lucide-react";
import { LEGAL_SERVICES } from "@/constants/legalServices";
import { AAUT_LOOKUP } from "@/lib/marketplace/aautLookup";
import { getSpecializationLiteracy } from "@/lib/lawyer/specializationInfo";

interface Props {
  specializations: string[];
}

const formatTL = (n: number) =>
  new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(n);

const CONSULTATION_FEE = 4000; // TBB 2026 AAÜT — Sözlü Danışmanlık ilk saat alt sınırı

const LawyerLegalFeeDisclosure = ({ specializations }: Props) => {
  const prefersReducedMotion = useReducedMotion();

  if (specializations.length === 0) return null;

  // Hukuki Danışmanlık her zaman en üstte; diğerleri alfabetik (tr) sıralı
  const sortedSpecializations = (() => {
    const isConsult = (s: string) => /hukuki\s*dan[ıi]ş?manl[ıi]k/i.test(s);
    const consult = specializations.filter(isConsult);
    const others = specializations
      .filter((s) => !isConsult(s))
      .sort((a, b) => a.localeCompare(b, "tr"));
    return [...consult, ...others];
  })();

  const fadeIn = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 12 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-60px" },
        transition: { duration: 0.45, ease: "easeOut" as const },
      };

  return (
    <motion.section
      {...fadeIn}
      className="container max-w-4xl mx-auto px-4 py-10 border-t border-border/40"
      aria-label="Çalışma Alanları ve 2026 Yasal Asgari Ücret Bilgilendirmesi"
    >
      {/* Başlık bloğu */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex items-start gap-3">
          <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-muted/60 text-muted-foreground border border-border/60 shrink-0">
            <Scale className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base md:text-lg font-serif text-foreground leading-snug">
              Çalışma Alanları ve{" "}
              <span className="whitespace-nowrap">2026 Yasal Asgari Ücret</span>{" "}
              Bilgilendirmesi
            </h2>
            <p className="text-[11px] uppercase tracking-widest text-muted-foreground mt-1.5">
              TBB Avukatlık Asgari Ücret Tarifesi (AAÜT) · Resmi Gazete 04.11.2025
            </p>
          </div>
        </div>
      </div>

      {/* Yasal çerçeve uyarısı */}
      <div className="mb-6 rounded-md border border-border/60 bg-muted/20 px-4 py-3 text-[12px] leading-relaxed text-muted-foreground/90 flex gap-2.5">
        <Info className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
        <span>
          Aşağıdaki kalemler avukatın belirlediği fiyatlar değil; 1136 sayılı
          Avukatlık Kanunu m.164 ve TBB AAÜT uyarınca{" "}
          <strong>kanunen alınması gereken asgari alt sınırlardır</strong>.
          Nihai vekâlet ücreti, dosya kapsamı ve yargı süreciyle birlikte
          yazılı sözleşmeyle belirlenir.
        </span>
      </div>

      {/* Çalışma alanları listesi */}
      <ul className="divide-y divide-border/40">
        {specializations.map((spec, i) => {
          const baseFee = AAUT_LOOKUP[spec] ?? 45000;
          const services = (LEGAL_SERVICES[spec] ?? []).slice(0, 4);
          const literacy = getSpecializationLiteracy(spec);

          return (
            <motion.li
              key={spec}
              initial={
                prefersReducedMotion ? false : { opacity: 0, y: 10 }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="py-6 first:pt-0"
            >
              {/* Alan başlığı + alan asgari sınırı */}
              <div className="flex items-start justify-between gap-4 mb-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Gavel className="h-4 w-4 text-muted-foreground shrink-0" />
                  <h3 className="text-[15px] font-medium text-foreground truncate">
                    {spec}
                  </h3>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground/80 font-bold">
                    TBB AAÜT 2026 · Alt Sınır
                  </div>
                  <div className="text-sm font-semibold text-foreground tabular-nums">
                    {formatTL(baseFee)}{" "}
                    <span className="text-[10px] font-bold text-primary/80 ml-1">
                      TBB AAÜT
                    </span>
                  </div>
                </div>
              </div>

              {/* Hukuk okuryazarlığı açıklaması */}
              <p className="text-[13px] leading-relaxed text-muted-foreground pl-6 mb-4">
                {literacy}
              </p>

              {/* Hizmet kalemleri (varsa) */}
              {services.length > 0 && (
                <div className="pl-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                    {services.map((svc) => (
                      <div
                        key={svc.id}
                        className="flex items-start justify-between gap-3 text-[13px] py-1 border-b border-dashed border-border/30 last:border-0"
                      >
                        <div className="flex items-start gap-2 min-w-0">
                          <FileCheck2 className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                          <span className="text-foreground/85 truncate">
                            {svc.name}
                          </span>
                        </div>
                        <span
                          className="text-muted-foreground tabular-nums whitespace-nowrap flex items-center gap-1.5"
                          title="TBB 2026 AAÜT Yasal Asgari Alt Sınırı"
                        >
                          {formatTL(svc.baseFee)}
                          <span className="text-[9.5px] font-bold text-primary/80 px-1 py-0.5 rounded-sm bg-primary/5 border border-primary/15">
                            TBB AAÜT
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-[10.5px] text-muted-foreground italic">
                    Yukarıdaki tutarlar <strong>TBB 2026 AAÜT</strong> Yasal
                    Asgari Alt Sınırlarıdır; nispi ücret hesabı dosya değerine
                    göre artabilir. Her dava kabulünde, daha önce ödenen{" "}
                    <strong className="text-foreground">
                      {formatTL(CONSULTATION_FEE)} (TBB AAÜT — Sözlü Danışmanlık 1 saat)
                    </strong>{" "}
                    tutarındaki strateji görüşmesi bedeli, toplam vekâlet
                    ücretinden mahsup edilir.
                  </p>
                </div>
              )}
            </motion.li>
          );
        })}
      </ul>

      {/* Mahsup notu — kanunen zorunlu bilgilendirme */}
      <div className="mt-8 rounded-md border border-primary/20 bg-primary/[0.04] px-4 py-4 flex gap-3">
        <Landmark className="h-4 w-4 mt-0.5 text-primary shrink-0" />
        <div className="text-[12.5px] leading-relaxed text-foreground/85">
          <strong className="text-foreground">Mahsup Hakkı (1136 sk. m.164):</strong>{" "}
          Dava Ön Değerlendirme ve Strateji Görüşmesi (Hukuki Danışmanlık)
          için ödenen{" "}
          <strong className="text-foreground tabular-nums">
            {formatTL(CONSULTATION_FEE)}
          </strong>{" "}
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm bg-primary/10 border border-primary/20 text-[10.5px] font-bold text-primary align-middle">
            TBB AAÜT · Sözlü Danışmanlık 1 saat
          </span>{" "}
          tutarındaki yasal asgari ücret, taraflar arasında yazılı vekâlet
          sözleşmesi imzalanması ve dava açılması durumunda toplam vekâlet
          ücretinden <strong>aynı miktarda mahsup edilir</strong>. Yani
          danışmanlık için ödediğiniz bedel kadar tutar, dava ücretinden
          düşülecektir.
        </div>
      </div>

      {/* Yasal dipnot */}
      <p className="mt-4 text-[10.5px] text-muted-foreground italic leading-relaxed">
        Bu tablo bir fiyat teklifi veya ticari ilan değildir. TBB Reklam Yasağı
        Yönetmeliği (09.08.2024) uyarınca avukatın çalışma alanları ve ilgili
        kanunî asgari ücret tarifesi hakkında bilgilendirme amacıyla
        sunulmuştur. Karşılaştırmalı fiyatlandırma, indirim, kampanya, başarı
        oranı veya müvekkil yorumu içermez.
      </p>
    </motion.section>
  );
};

export default LawyerLegalFeeDisclosure;
