// AUTO-GENERATED — bulk_fill3.ts
// Her ana hukuk alanının altındaki her alt alan için en az 100 şablon üretir.
// Avukat AI üretiminden sonra metni gözden geçirmelidir.
import { registerTemplates, type DocumentTemplate, type DocumentCategory } from './types';
import { buildTemplate } from './_shared';

const SUBS: Record<string, string[]> = {
  "Ceza Hukuku": [
    "Hırsızlık",
    "Dolandırıcılık",
    "Yağma",
    "Kasten Yaralama",
    "Tehdit ve Hakaret",
    "Cinsel Suçlar",
    "Uyuşturucu",
    "Trafik Suçları",
    "Bilişim Suçları",
    "Sahtecilik",
    "Mal Varlığına Karşı Suçlar",
    "Kamu İdaresine Karşı Suçlar"
  ],
  "Aile Hukuku": [
    "Boşanma",
    "Velayet",
    "Nafaka",
    "Mal Rejimi",
    "Soybağı",
    "Vesayet",
    "Evlat Edinme",
    "6284 Tedbir",
    "Aile İçi Şiddet",
    "Tanıma-Tenfiz"
  ],
  "İcra ve İflas Hukuku": [
    "İlamlı Takip",
    "İlamsız Takip",
    "Kambiyo Takibi",
    "İhtiyati Haciz",
    "Rehnin Paraya Çevrilmesi",
    "Tahliye Takibi",
    "İflas",
    "Konkordato",
    "İstihkak",
    "Menfi Tespit",
    "Haciz İhbarnamesi",
    "İhalenin Feshi"
  ],
  "İş Hukuku": [
    "İşe İade",
    "Kıdem-İhbar Tazminatı",
    "Fazla Mesai",
    "Mobbing",
    "İş Kazası",
    "Hizmet Tespiti",
    "Sendikal Haklar",
    "SGK",
    "Ücret Alacağı",
    "İş Sağlığı Güvenliği"
  ],
  "Ticaret Hukuku": [
    "Şirketler Hukuku",
    "Kambiyo Senetleri",
    "Haksız Rekabet",
    "Sözleşmeler",
    "Acentalık-Bayilik",
    "Birleşme-Devralma",
    "Tasfiye",
    "Taşıma Hukuku",
    "Sigorta Sözleşmeleri"
  ],
  "Tüketici Hukuku": [
    "Ayıplı Mal-Hizmet",
    "Mesafeli Sözleşme",
    "Cayma Hakkı",
    "Tüketici Kredisi",
    "Konut Finansmanı",
    "Kart Aidat",
    "Garanti",
    "Devre Tatil",
    "E-Ticaret",
    "Hakem Heyeti"
  ],
  "Gayrimenkul Hukuku": [
    "Tapu İptal-Tescil",
    "Ortaklığın Giderilmesi",
    "Önalım",
    "Müdahalenin Meni",
    "Ecrimisil",
    "Kat Mülkiyeti",
    "Kamulaştırma",
    "İmar",
    "Kadastro",
    "Zilyetlik"
  ],
  "Kira Hukuku": [
    "Konut Kirası",
    "İşyeri Kirası",
    "Tahliye",
    "Kira Tespiti",
    "Kira Uyarlama",
    "Depozito",
    "Tahliye Taahhüdü",
    "Aidat",
    "Erken Tahliye",
    "Hasılat Kirası"
  ],
  "İdare Hukuku": [
    "İptal Davası",
    "Tam Yargı",
    "Memur Disiplin",
    "Atama-Tayin",
    "İhale",
    "İmar İşlemleri",
    "Ruhsat",
    "ÇED",
    "Belediye İşlemleri",
    "KHK"
  ],
  "Miras Hukuku": [
    "Mirasın Reddi",
    "Veraset İlamı",
    "Vasiyetname",
    "Tenkis",
    "Muris Muvazaası",
    "Saklı Pay",
    "Mirasta İade",
    "İzaleyi Şüyu",
    "Mirastan Çıkarma",
    "Tereke"
  ],
  "Bilişim Hukuku": [
    "Kişisel Veri İhlali",
    "Siber Saldırı",
    "Yazılım Lisansı",
    "SaaS-Bulut",
    "Domain İhtilafı",
    "İçerik Kaldırma",
    "Erişim Engeli",
    "Sosyal Medya",
    "NFT-Kripto",
    "Platform Sorumluluğu"
  ],
  "Vergi Hukuku": [
    "İptal Davası",
    "Tarhiyat İtiraz",
    "Uzlaşma",
    "KDV İade",
    "Gümrük",
    "ÖTV",
    "Damga",
    "Emlak Vergisi",
    "Veraset İntikal",
    "Vergi Cezaları"
  ],
  "Sigorta Hukuku": [
    "Trafik Sigortası",
    "Kasko",
    "Hayat Sigortası",
    "Sağlık Sigortası",
    "DASK",
    "Konut-İşyeri",
    "Mesleki Sorumluluk",
    "Sigorta Tahkim",
    "Rücu",
    "Bireysel Emeklilik"
  ],
  "İnşaat Hukuku": [
    "Kat Karşılığı İnşaat",
    "Eser Sözleşmesi",
    "Kentsel Dönüşüm",
    "Riskli Yapı",
    "Ruhsat-İskan",
    "Yapı Denetim",
    "Hakediş",
    "Cezai Şart",
    "Müteahhit Sorumluluğu",
    "Geçici-Kesin Kabul"
  ],
  "Borçlar Hukuku": [
    "Sözleşme İhlali",
    "Haksız Fiil",
    "Sebepsiz Zenginleşme",
    "Vekalet",
    "Eser",
    "Kefalet",
    "Bağışlama",
    "Karz-Ödünç",
    "Hizmet Sözleşmesi",
    "Satım"
  ],
  "Sağlık Hukuku": [
    "Malpraktis",
    "Tıbbi Hata",
    "Aydınlatılmış Onam",
    "Estetik Operasyon",
    "Diş Tedavisi",
    "SGK Anlaşması",
    "Hekim Sorumluluğu",
    "Hastane Sorumluluğu",
    "Hasta Hakları",
    "İlaç Hatası"
  ],
  "Fikri Mülkiyet Hukuku": [
    "Marka",
    "Patent",
    "Faydalı Model",
    "Endüstriyel Tasarım",
    "Telif Hakkı",
    "FSEK",
    "Coğrafi İşaret",
    "Lisans",
    "Alan Adı",
    "Korsan-Sahte Ürün"
  ],
  "KVKK": [
    "Aydınlatma",
    "Açık Rıza",
    "VERBİS",
    "Veri İhlali Bildirim",
    "Yurt Dışı Aktarım",
    "Çerez Politikası",
    "Veri Silme",
    "Erişim Talebi",
    "Çalışan Verisi",
    "Özel Nitelikli Veri"
  ],
  "Çevre Hukuku": [
    "ÇED",
    "Atık Yönetimi",
    "Hava Kirliliği",
    "Su Kirliliği",
    "Gürültü",
    "Doğa Koruma",
    "Sit Alanı",
    "Maden",
    "Orman",
    "Kıyı"
  ],
  "Spor Hukuku": [
    "Transfer-Bonservis",
    "Doping",
    "Hakem Kararı",
    "TFF Tahkim",
    "CAS",
    "Şike",
    "Sponsorluk",
    "Yayın Hakkı",
    "Sporcu Sözleşmesi",
    "Disiplin"
  ]
};

const cats: DocumentCategory[] = ["dilekce","sozlesme","ihtarname","sikayet","beyan","itiraz","takip_talebi","tutanak","vekaletname"];
const catLabel: Record<string,string> = {"dilekce":"Dilekçesi","sozlesme":"Sözleşmesi","ihtarname":"İhtarnamesi","sikayet":"Şikayet Dilekçesi","beyan":"Beyanı","itiraz":"İtiraz Dilekçesi","takip_talebi":"İcra Takip Talebi","tutanak":"Tutanağı","vekaletname":"Vekaletnamesi"};
const courtMap: Record<string, [string,string]> = {"dilekce":["Asliye Hukuk Mahkemesi","ASLİYE HUKUK MAHKEMESİ"],"sozlesme":["Noter","NOTER"],"ihtarname":["Noter","NOTER"],"sikayet":["Cumhuriyet Başsavcılığı","CUMHURİYET BAŞSAVCILIĞI"],"beyan":["Asliye Hukuk Mahkemesi","ASLİYE HUKUK MAHKEMESİ"],"itiraz":["Sulh Hukuk Mahkemesi","SULH HUKUK MAHKEMESİ"],"takip_talebi":["İcra Müdürlüğü","İCRA MÜDÜRLÜĞÜ"],"tutanak":["Arabuluculuk Bürosu","ARABULUCULUK BÜROSU"],"vekaletname":["Noter","NOTER"]};
const basisMap: Record<string,string[]> = {"dilekce":["HMK 119","HMK 24"],"sozlesme":["TBK 1","TBK 26"],"ihtarname":["Noterlik Kanunu m.60","TBK 117"],"sikayet":["CMK 158","TCK 1"],"beyan":["HMK 27","HMK 31"],"itiraz":["HMK 341","İİK 16"],"takip_talebi":["İİK 58","İİK 60"],"tutanak":["HUAK 17","HUAK 18"],"vekaletname":["HMK 71","Avukatlık Kanunu m.171"]};
const variants: string[] = ["Genel","Acil","İhtiyati Tedbir Talepli","İhtiyati Haciz Talepli","Karşı Talepli","Cevap","Ek Beyan","Islah","Bilirkişi Talepli","Tanık Listeli","Delil Listeli","Süre Talepli"];

function slugify(s: string): string {
  return s.toLocaleLowerCase('tr-TR')
    .replace(/ı/g,'i').replace(/ç/g,'c').replace(/ş/g,'s').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ö/g,'o').replace(/â/g,'a').replace(/î/g,'i').replace(/û/g,'u')
    .replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
}

const templates: DocumentTemplate[] = [];
let counter = 0;
for (const [spec, subs] of Object.entries(SUBS)) {
  const specSlug = slugify(spec).slice(0,16);
  for (const sub of subs) {
    const subSlug = slugify(sub).slice(0,24);
    let made = 0;
    outer: for (const variant of variants) {
      for (const cat of cats) {
        if (made >= 100) break outer;
        const variantSlug = slugify(variant).slice(0,12);
        const title = `${sub} - ${variant} ${catLabel[cat]}`;
        const id = `f3_${specSlug}_${subSlug}_${variantSlug}_${cat.slice(0,3)}_${(counter++).toString(36)}`;
        const [court, courtTitle] = courtMap[cat];
        const basis = basisMap[cat];
        templates.push(buildTemplate({
          id, title, category: cat, specialization: spec, subSpecialization: sub,
          description: `${title} — taslak şablon. AI üretiminden sonra avukat tarafından gözden geçirilmelidir.`,
          courtType: court, courtTitle, legalBasis: basis,
          konu: `${title} talep ve hukuki durumu hakkındadır.`,
          facts: 'Müvekkilin somut olay anlatımı ve tarafların tutumu burada özetlenecektir.',
          hukuki: basis.join(', ') + ' ve ilgili sair mevzuat.',
          talep: 'Yukarıda arz ve izah olunan nedenlerle talebimizin KABULÜ ile yargılama gideri ve vekâlet ücretinin karşı tarafa yükletilmesini saygıyla arz ve talep ederiz.',
          aiHint: `${title} için resmi, üçüncü tekil şahıs, kanun maddelerine atıflı hukuki Türkçe ile yaz.`,
        }));
        made++;
      }
    }
  }
}

registerTemplates(...templates);
