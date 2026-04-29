// Dava türüne özel belge önerileri
// Her ana uzmanlık alanı için "ortak" liste + alt uzmanlık alanlarına özel ek listeler.
// Her belge "client" (müvekkil yükler) veya "lawyer" (avukat yükler / hazırlar) olarak işaretli.

export type SuggestedUploader = "client" | "lawyer";

export interface SuggestedDoc {
  /** Stable id — also used for matching against uploaded file names */
  id: string;
  /** Belge başlığı (kullanıcıya gösterilir) */
  label: string;
  /** Kim yüklemeli */
  uploader: SuggestedUploader;
  /** Zorunlu mu (yıldız ile gösterilir) */
  required?: boolean;
  /** Kısa açıklama */
  hint?: string;
  /** Eşleşme için alternatif anahtar kelimeler (dosya adı içinde) */
  keywords?: string[];
}

export interface SpecializationDocs {
  /** Ana uzmanlık alanına ortak belgeler */
  common: SuggestedDoc[];
  /** Alt uzmanlık alanına özel ek belgeler. Key: tam alt uzmanlık adı veya alt-string */
  bySub?: Record<string, SuggestedDoc[]>;
}

// ---- Yardımcı kısaltmalar ----
const C = (id: string, label: string, opts: Partial<SuggestedDoc> = {}): SuggestedDoc => ({
  id, label, uploader: "client", ...opts,
});
const L = (id: string, label: string, opts: Partial<SuggestedDoc> = {}): SuggestedDoc => ({
  id, label, uploader: "lawyer", ...opts,
});

// Tüm davalarda ortak olan çekirdek belgeler
export const UNIVERSAL_DOCS: SuggestedDoc[] = [
  C("kimlik", "Kimlik fotokopisi (T.C. nüfus cüzdanı)", { required: true, keywords: ["kimlik", "nufus", "tc"] }),
  C("ikametgah", "Yerleşim yeri (ikametgah) belgesi", { keywords: ["ikametgah", "yerlesim"] }),
  L("vekalet", "Vekaletname (avukat tarafından düzenlenir)", { required: true, keywords: ["vekalet"] }),
  L("baro_pulu", "Baro pulu makbuzu", { keywords: ["baro", "pul"] }),
];

export const DOCUMENT_SUGGESTIONS: Record<string, SpecializationDocs> = {
  "Aile Hukuku": {
    common: [
      C("evlilik_cuzdani", "Evlilik cüzdanı / nüfus kayıt örneği", { required: true, keywords: ["evlilik", "nufus kayit"] }),
      C("aile_nufus", "Aile nüfus kayıt tablosu (vukuatlı)", { required: true, keywords: ["vukuat"] }),
      L("dava_dilekce_aile", "Dava dilekçesi (avukat hazırlar)", { required: true, keywords: ["dilekce"] }),
    ],
    bySub: {
      "Boşanma": [
        C("anlasma_protokolu", "Anlaşmalı boşanma protokolü taslağı", { hint: "Anlaşmalı boşanmada", keywords: ["protokol"] }),
        C("mal_listesi", "Edinilmiş mal beyanı / banka ekstreleri", { keywords: ["mal", "ekstre"] }),
        C("tanik_listesi", "Tanık listesi ve iletişim bilgileri", { keywords: ["tanik"] }),
        C("siddet_belgeleri", "Şiddet/aldatma delilleri (fotoğraf, mesaj, rapor)", { keywords: ["delil", "siddet"] }),
        L("tedbir_dilekce", "Tedbir nafakası talep dilekçesi", { keywords: ["tedbir", "nafaka"] }),
      ],
      "Velayet": [
        C("okul_belgesi", "Çocuğun okul/kreş belgesi", { keywords: ["okul"] }),
        C("saglik_raporu", "Çocuğun sağlık raporu", { keywords: ["saglik"] }),
        C("gelir_belgesi", "Gelir/maaş bordrosu", { keywords: ["bordro", "gelir"] }),
        L("pedagog_talep", "Pedagog/uzman görüşü talep dilekçesi"),
      ],
      "Nafaka": [
        C("gelir_belgesi", "Gelir belgesi (maaş bordrosu, SGK dökümü)", { required: true, keywords: ["bordro", "sgk"] }),
        C("gider_belgeleri", "Aylık gider belgeleri (kira, fatura)", { keywords: ["fatura", "kira"] }),
      ],
      "Miras": [
        C("veraset_ilami", "Veraset ilamı (mirasçılık belgesi)", { required: true, keywords: ["veraset"] }),
        C("tapu_kayit", "Murisin tapu/araç kayıtları", { keywords: ["tapu"] }),
        C("banka_hesap", "Banka hesap dökümleri (muris adına)", { keywords: ["banka"] }),
      ],
    },
  },

  "Ceza Hukuku": {
    common: [
      C("ifade_tutanak", "İfade/sorgu tutanağı (varsa)", { keywords: ["ifade", "sorgu"] }),
      C("iddianame", "İddianame / soruşturma dosyası", { keywords: ["iddianame"] }),
      C("delil_listesi", "Lehe deliller (görüntü, mesaj, kamera kaydı)", { keywords: ["delil", "kamera"] }),
      C("tanik_bilgi", "Lehe tanık bilgileri", { keywords: ["tanik"] }),
      L("savunma_dilekce", "Savunma dilekçesi (avukat hazırlar)", { required: true, keywords: ["savunma"] }),
      L("tahliye_talep", "Tutukluluğa itiraz / tahliye talep dilekçesi", { keywords: ["tahliye", "itiraz"] }),
    ],
    bySub: {
      "Trafik": [
        C("kaza_tespit", "Kaza tespit tutanağı", { required: true, keywords: ["kaza", "tespit"] }),
        C("alkol_raporu", "Alkol/uyuşturucu raporu", { keywords: ["alkol"] }),
        C("ehliyet", "Ehliyet fotokopisi", { keywords: ["ehliyet"] }),
      ],
      "Uyuşturucu": [
        C("kriminal_rapor", "Kriminal laboratuvar raporu", { keywords: ["kriminal"] }),
        C("arama_tutanak", "Arama ve el koyma tutanağı", { keywords: ["arama"] }),
      ],
      "Yaralama": [
        C("adli_rapor", "Adli tıp / hastane raporu", { required: true, keywords: ["adli", "rapor"] }),
        C("olay_yeri", "Olay yeri fotoğrafları", { keywords: ["olay"] }),
      ],
      "Dolandırıcılık": [
        C("dekont", "Banka dekontları / havale kayıtları", { required: true, keywords: ["dekont", "havale"] }),
        C("yazismalar", "WhatsApp/SMS/E-posta yazışmaları", { keywords: ["yazisma", "whatsapp"] }),
      ],
    },
  },

  "İş Hukuku": {
    common: [
      C("is_sozlesme", "İş sözleşmesi", { required: true, keywords: ["sozlesme", "is"] }),
      C("bordrolar", "Son 12 ay maaş bordroları", { required: true, keywords: ["bordro"] }),
      C("sgk_dokum", "SGK hizmet dökümü", { required: true, keywords: ["sgk"] }),
      C("fesih_bildirim", "Fesih bildirimi / istifa yazısı", { keywords: ["fesih", "istifa"] }),
      C("ihtar", "İhtarname (varsa)", { keywords: ["ihtar"] }),
      L("dava_dilekce_is", "İş davası dilekçesi", { required: true }),
      L("arabulucu_tutanak", "Arabuluculuk son tutanağı", { required: true, keywords: ["arabulucu"] }),
    ],
    bySub: {
      "İşe iade": [
        C("yazili_fesih", "Yazılı fesih bildirimi", { required: true }),
        C("savunma_yazi", "İşveren tarafından istenen savunma yazısı"),
      ],
      "Kıdem": [
        C("isten_cikis", "İşten ayrılış bildirgesi (SGK)", { required: true }),
        C("yillik_izin", "Kullanılmayan yıllık izin kayıtları"),
      ],
      "İş kazası": [
        C("kaza_tutanak", "İş kazası tutanağı (SGK)", { required: true }),
        C("hastane_rapor", "Hastane raporu / engellilik oranı", { required: true }),
      ],
    },
  },

  "İcra İflas Hukuku": {
    common: [
      C("borc_belge", "Borç senedi / sözleşme / fatura", { required: true, keywords: ["senet", "fatura"] }),
      C("dekont_odeme", "Yapılan kısmi ödemelerin dekontları", { keywords: ["dekont"] }),
      L("takip_talep", "İcra takip talebi (avukat hazırlar)", { required: true, keywords: ["takip"] }),
      L("odeme_emri", "Ödeme emri tebligatı", { keywords: ["odeme emri"] }),
    ],
    bySub: {
      "İlamsız": [
        C("borc_aciklama", "Borcun ayrıntılı açıklaması (yazılı beyan)"),
      ],
      "İlamlı": [
        C("mahkeme_karari", "Mahkeme ilamı / karar örneği", { required: true }),
      ],
      "İflas": [
        C("ticari_defter", "Ticari defter ve kayıtlar"),
        C("bilanco", "Son 3 yıl bilançosu", { required: true }),
      ],
    },
  },

  "Gayrimenkul Hukuku": {
    common: [
      C("tapu", "Tapu senedi", { required: true, keywords: ["tapu"] }),
      C("emlak_beyan", "Emlak vergisi beyanı", { keywords: ["emlak"] }),
      C("imar_durum", "İmar durumu belgesi", { keywords: ["imar"] }),
      L("dava_dilekce_gayri", "Dava dilekçesi (avukat hazırlar)", { required: true }),
    ],
    bySub: {
      "Kira": [
        C("kira_sozlesme", "Kira sözleşmesi", { required: true, keywords: ["kira", "sozlesme"] }),
        C("kira_dekont", "Kira ödeme dekontları (son 12 ay)", { keywords: ["dekont"] }),
        C("ihtar_kira", "Çekilen ihtarname", { keywords: ["ihtar"] }),
      ],
      "Tapu iptal": [
        C("tapu_kayit_eski", "Tapunun geçmişe dönük kayıtları", { required: true }),
        C("satis_belge", "Satış sözleşmesi / vekaletname"),
      ],
      "Kat mülkiyeti": [
        C("yonetim_plani", "Yönetim planı", { required: true }),
        C("genel_kurul", "Genel kurul tutanakları"),
      ],
    },
  },

  "Miras Hukuku": {
    common: [
      C("veraset_ilami", "Veraset ilamı / mirasçılık belgesi", { required: true, keywords: ["veraset"] }),
      C("nufus_kayit_miras", "Aile nüfus kayıt tablosu", { required: true }),
      C("muris_tapu", "Murisin tapu/araç/banka kayıtları", { keywords: ["tapu", "banka"] }),
      C("vasiyet", "Vasiyetname (varsa)", { keywords: ["vasiyet"] }),
      L("dava_dilekce_miras", "Miras davası dilekçesi", { required: true }),
    ],
    bySub: {
      "Tenkis": [
        C("hibe_belgeleri", "Sağlığında yapılan hibe/satış belgeleri", { required: true }),
      ],
      "İzale-i şüyu": [
        C("ortakli_tapu", "Paylı mülkiyet tapuları", { required: true }),
        C("kiymet_takdiri", "Bilirkişi kıymet takdir raporu (varsa)"),
      ],
    },
  },

  "Ticaret Hukuku": {
    common: [
      C("ticari_sicil", "Ticaret sicil gazetesi", { required: true, keywords: ["sicil"] }),
      C("imza_sirkuleri", "İmza sirküleri", { required: true, keywords: ["imza"] }),
      C("vergi_levha", "Vergi levhası", { keywords: ["vergi"] }),
      C("sozlesme_ticari", "Uyuşmazlığa konu sözleşme", { required: true }),
      L("dava_dilekce_tic", "Dava dilekçesi (avukat hazırlar)", { required: true }),
    ],
    bySub: {
      "Çek/Senet": [
        C("cek_senet", "Çek/senet aslı veya fotokopisi", { required: true, keywords: ["cek", "senet"] }),
        C("ihtar_cek", "Çekilen ihtarname"),
      ],
      "Şirket": [
        C("ana_sozlesme", "Şirket ana sözleşmesi", { required: true }),
        C("ortaklar_kurul", "Ortaklar kurulu kararları"),
      ],
    },
  },

  "Bilişim Hukuku": {
    common: [
      C("ekran_goruntu", "Ekran görüntüleri (zaman damgalı)", { required: true, keywords: ["ekran", "screenshot"] }),
      C("noter_tespit", "Noter tespit tutanağı (varsa)", { keywords: ["noter"] }),
      C("hosting_log", "Hosting / IP log kayıtları", { keywords: ["log", "ip"] }),
      C("yazismalar", "E-posta / mesaj yazışmaları", { keywords: ["yazisma"] }),
      L("btk_basvuru", "BTK / 5651 başvuru dilekçesi", { keywords: ["btk", "5651"] }),
    ],
    bySub: {
      "Hakaret": [
        C("link_url", "Hakaret içeren paylaşım linkleri", { required: true }),
      ],
      "Veri ihlali": [
        C("kvkk_basvuru", "KVKK Kuruluna başvuru yazısı"),
      ],
    },
  },

  "Tıbbi Malpraktis": {
    common: [
      C("hasta_dosya", "Hasta dosyası (epikriz, tetkikler)", { required: true, keywords: ["epikriz", "tetkik"] }),
      C("ameliyat_rapor", "Ameliyat / işlem raporları", { required: true }),
      C("rontgen_mr", "Röntgen, MR, tomografi görüntüleri", { keywords: ["rontgen", "mr"] }),
      C("recete", "Reçete ve ilaç kayıtları"),
      C("fatura_saglik", "Sağlık harcaması fatura ve makbuzları", { keywords: ["fatura"] }),
      L("bilirkisi_talep", "Adli Tıp / bilirkişi talep dilekçesi", { required: true }),
    ],
  },

  "Vergi Hukuku": {
    common: [
      C("vergi_ihbarname", "Vergi/ceza ihbarnamesi", { required: true, keywords: ["ihbarname"] }),
      C("vergi_levha", "Vergi levhası", { keywords: ["levha"] }),
      C("defter_kayit", "Yasal defter ve kayıtlar"),
      C("fatura_donem", "İlgili döneme ait fatura örnekleri"),
      L("uzlasma_basvuru", "Uzlaşma başvuru dilekçesi", { keywords: ["uzlasma"] }),
      L("dava_dilekce_vergi", "Vergi mahkemesi dilekçesi", { required: true }),
    ],
  },

  "Sigorta Hukuku": {
    common: [
      C("police", "Sigorta poliçesi", { required: true, keywords: ["police"] }),
      C("hasar_dosya", "Hasar dosyası / ekspertiz raporu", { required: true, keywords: ["ekspertiz", "hasar"] }),
      C("kaza_tespit", "Kaza/olay tespit tutanağı", { keywords: ["kaza"] }),
      C("red_yazisi", "Sigorta şirketi red/eksik ödeme yazısı"),
      L("tahkim_basvuru", "Sigorta Tahkim Komisyonu başvurusu", { keywords: ["tahkim"] }),
    ],
  },

  "İnşaat Hukuku": {
    common: [
      C("insaat_sozlesme", "Eser / kat karşılığı inşaat sözleşmesi", { required: true, keywords: ["sozlesme"] }),
      C("ruhsat", "Yapı ruhsatı / iskan", { keywords: ["ruhsat", "iskan"] }),
      C("hakedis", "Hakediş raporları ve ödeme dekontları", { keywords: ["hakedis"] }),
      C("teknik_proje", "Teknik proje ve onaylı çizimler"),
      L("bilirkisi_insaat", "Bilirkişi keşif talep dilekçesi"),
    ],
  },

  "Hukuki Danışmanlık": {
    common: [
      C("konu_ozet", "Danışılacak konunun yazılı özeti"),
      C("ilgili_belgeler", "Konuya ilişkin tüm belgeler/yazışmalar"),
      L("hukuki_gorus", "Hukuki görüş yazısı (avukat hazırlar)"),
    ],
  },
};

/**
 * Verilen ana ve alt uzmanlık alanına göre önerilen belge listesi.
 * UNIVERSAL_DOCS her zaman en başta döner.
 */
export function getSuggestedDocuments(
  specialization?: string | null,
  subSpecialization?: string | null,
): SuggestedDoc[] {
  const out: SuggestedDoc[] = [...UNIVERSAL_DOCS];
  if (!specialization) return out;
  const spec = DOCUMENT_SUGGESTIONS[specialization];
  if (!spec) return out;
  out.push(...spec.common);
  if (subSpecialization && spec.bySub) {
    for (const [key, list] of Object.entries(spec.bySub)) {
      if (
        subSpecialization.toLowerCase().includes(key.toLowerCase()) ||
        key.toLowerCase().includes(subSpecialization.toLowerCase())
      ) {
        out.push(...list);
      }
    }
  }
  return out;
}

/**
 * Yüklenmiş dosya adlarına bakarak öneri belgesinin "yüklendi" sayılıp sayılmayacağını döner.
 */
export function isSuggestedDocUploaded(
  doc: SuggestedDoc,
  uploadedFileNames: string[],
): boolean {
  if (!uploadedFileNames.length) return false;
  const haystacks = uploadedFileNames.map((n) =>
    n.toLowerCase().replace(/[ığüşöçİĞÜŞÖÇ]/g, (c) => {
      const map: Record<string, string> = {
        ı: "i", İ: "i", ğ: "g", Ğ: "g", ü: "u", Ü: "u",
        ş: "s", Ş: "s", ö: "o", Ö: "o", ç: "c", Ç: "c",
      };
      return map[c] || c;
    }),
  );
  const needles = [doc.id.toLowerCase(), ...(doc.keywords || []).map((k) => k.toLowerCase())];
  // Etiketten de kelime çıkar
  doc.label
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4)
    .forEach((w) => needles.push(w));
  return haystacks.some((h) => needles.some((n) => n && h.includes(n)));
}
