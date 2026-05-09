// Türkiye Cumhuriyeti Anayasası — sık atıf yapılan maddelerin seçilmiş özeti.
// Kaynak: AybarsBarut/Turkiye-Cumhuriyeti-Anayasasi-Repo (CC0/MIT)
// Buradaki metinler yalnızca dilekçelerde "Anayasal Dayanak Ekle" otomasyonu için
// referans amaçlıdır; tam ve güncel metin için resmi Anayasa Mahkemesi yayınına bakılmalıdır.

export interface AnayasaMaddesi {
  no: number;
  baslik: string;
  ozet: string;
  konular: string[];
}

export const ANAYASA_MADDELERI: AnayasaMaddesi[] = [
  { no: 2, baslik: "Cumhuriyetin nitelikleri", ozet: "Türkiye Cumhuriyeti, demokratik, laik ve sosyal bir hukuk Devletidir.", konular: ["hukuk devleti", "laiklik"] },
  { no: 5, baslik: "Devletin temel amaç ve görevleri", ozet: "Kişinin temel hak ve hürriyetlerini sosyal hukuk devleti ve adalet ilkeleriyle bağdaşmayacak şekilde sınırlayan engelleri kaldırmak Devletin temel görevidir.", konular: ["temel haklar"] },
  { no: 10, baslik: "Kanun önünde eşitlik", ozet: "Herkes, dil, ırk, renk, cinsiyet, siyasi düşünce, felsefi inanç, din, mezhep ve benzeri sebeplerle ayırım gözetilmeksizin kanun önünde eşittir.", konular: ["eşitlik", "ayrımcılık"] },
  { no: 12, baslik: "Temel hakların niteliği", ozet: "Herkes, kişiliğine bağlı, dokunulmaz, devredilmez, vazgeçilmez temel hak ve hürriyetlere sahiptir.", konular: ["temel haklar"] },
  { no: 17, baslik: "Kişinin dokunulmazlığı", ozet: "Herkes, yaşama, maddi ve manevi varlığını koruma ve geliştirme hakkına sahiptir.", konular: ["yaşam hakkı", "kişilik hakları"] },
  { no: 20, baslik: "Özel hayatın gizliliği", ozet: "Herkes, özel hayatına ve aile hayatına saygı gösterilmesini isteme hakkına sahiptir. Kişisel veriler ancak kanunda öngörülen hallerde işlenebilir.", konular: ["KVKK", "özel hayat", "kişisel veri"] },
  { no: 35, baslik: "Mülkiyet hakkı", ozet: "Herkes, mülkiyet ve miras haklarına sahiptir. Bu haklar, ancak kamu yararı amacıyla, kanunla sınırlanabilir.", konular: ["mülkiyet", "kamulaştırma", "miras"] },
  { no: 36, baslik: "Hak arama hürriyeti", ozet: "Herkes, meşru vasıta ve yollardan faydalanmak suretiyle yargı mercileri önünde davacı veya davalı olarak iddia ve savunma ile adil yargılanma hakkına sahiptir.", konular: ["adil yargılanma", "savunma"] },
  { no: 38, baslik: "Suç ve cezalara ilişkin esaslar", ozet: "Kimse, işlendiği zaman yürürlükte bulunan kanunun suç saymadığı bir fiilden dolayı cezalandırılamaz. Suçluluğu hükmen sabit oluncaya kadar kimse suçlu sayılamaz.", konular: ["ceza", "masumiyet karinesi"] },
  { no: 40, baslik: "Temel hakların korunması", ozet: "Anayasa ile tanınmış hak ve hürriyetleri ihlâl edilen herkes, yetkili makama geciktirilmeden başvurma imkânının sağlanmasını isteme hakkına sahiptir.", konular: ["hak ihlali"] },
  { no: 41, baslik: "Ailenin korunması", ozet: "Aile, Türk toplumunun temelidir ve eşler arasında eşitliğe dayanır. Devlet, ailenin huzur ve refahı için tedbirler alır.", konular: ["aile", "boşanma", "nafaka"] },
  { no: 48, baslik: "Çalışma ve sözleşme hürriyeti", ozet: "Herkes, dilediği alanda çalışma ve sözleşme hürriyetlerine sahiptir.", konular: ["sözleşme", "iş hukuku"] },
  { no: 49, baslik: "Çalışma hakkı ve ödevi", ozet: "Çalışma, herkesin hakkı ve ödevidir. Devlet, çalışanların hayat seviyesini yükseltmek için tedbirler alır.", konular: ["iş hukuku", "kıdem tazminatı"] },
  { no: 56, baslik: "Sağlık hizmetleri ve çevrenin korunması", ozet: "Herkes, sağlıklı ve dengeli bir çevrede yaşama hakkına sahiptir.", konular: ["çevre", "sağlık"] },
  { no: 90, baslik: "Milletlerarası andlaşmalar", ozet: "Usulüne göre yürürlüğe konulmuş temel hak ve özgürlüklere ilişkin milletlerarası andlaşmalarla kanunların aynı konuda farklı hükümler içermesi nedeniyle çıkabilecek uyuşmazlıklarda milletlerarası andlaşma hükümleri esas alınır.", konular: ["AİHS", "uluslararası"] },
  { no: 138, baslik: "Mahkemelerin bağımsızlığı", ozet: "Hâkimler, görevlerinde bağımsızdırlar; Anayasaya, kanuna ve hukuka uygun olarak vicdani kanaatlerine göre hüküm verirler.", konular: ["yargı bağımsızlığı"] },
  { no: 141, baslik: "Duruşmaların açık ve kararların gerekçeli olması", ozet: "Bütün mahkemelerin her türlü kararları gerekçeli olarak yazılır. Davaların en az giderle ve mümkün olan süratle sonuçlandırılması yargının görevidir.", konular: ["gerekçe", "makul süre"] },
];

export function findAnayasaByKonu(konu: string): AnayasaMaddesi[] {
  const k = konu.toLocaleLowerCase("tr-TR");
  return ANAYASA_MADDELERI.filter((m) =>
    m.konular.some((x) => x.toLocaleLowerCase("tr-TR").includes(k)) ||
    m.baslik.toLocaleLowerCase("tr-TR").includes(k) ||
    m.ozet.toLocaleLowerCase("tr-TR").includes(k),
  );
}

export function formatAnayasaCitation(m: AnayasaMaddesi): string {
  return `T.C. Anayasası m.${m.no} (${m.baslik})`;
}
