// AUTO-GENERATED — bulk_fill4.ts
// Mevcut alt alanlardan 100 altında kalan girdileri tamamlar.
import { registerTemplates, type DocumentTemplate, type DocumentCategory } from './types';
import { buildTemplate } from './_shared';

const NEED: Array<[string,string,number]> = [["Aile Hukuku","Şiddet",97],["Aile Hukuku","Tazminat",98],["Aile Hukuku","Evlilik",98],["Aile Hukuku","Nişan",99],["İş Hukuku","İşçi Alacakları",87],["İş Hukuku","Alacak",94],["İş Hukuku","Tazminat",97],["İş Hukuku","Kaza",98],["İş Hukuku","Sendika",99],["İş Hukuku","Disiplin",99],["İcra ve İflas Hukuku","İpotek Takibi",99],["İcra ve İflas Hukuku","Kira Takibi",99],["İcra ve İflas Hukuku","Takip",97],["İcra ve İflas Hukuku","Haciz",96],["İcra ve İflas Hukuku","Satış",99],["İcra ve İflas Hukuku","Tasarrufun İptali",99],["İcra ve İflas Hukuku","Cezai",98],["Ceza Hukuku","Yaralama",97],["Ceza Hukuku","Mal Varlığı",99],["Ceza Hukuku","Şeref",99],["Ceza Hukuku","Genel",99],["Ceza Hukuku","Hakaret",99],["Ceza Hukuku","Tehdit",99],["Ceza Hukuku","Güveni Kötüye Kullanma",99],["Ceza Hukuku","Soruşturma",99],["Ceza Hukuku","Koruma Tedbiri",98],["Ceza Hukuku","Yargılama",96],["Ceza Hukuku","Kanun Yolları",96],["Ceza Hukuku","Uzlaştırma",99],["İdare Hukuku","İmar",96],["İdare Hukuku","Memur",96],["İdare Hukuku","SGK",99],["İdare Hukuku","İdari Yaptırım",99],["İdare Hukuku","KVKK",99],["İdare Hukuku","Bilgi Edinme",99],["İdare Hukuku","Çevre",99],["İdare Hukuku","Kanun Yolları",99],["Tüketici Hukuku","Ayıplı Mal",96],["Tüketici Hukuku","Ayıplı Hizmet",98],["Tüketici Hukuku","Paket Tur",99],["Tüketici Hukuku","Bankacılık",98],["Tüketici Hukuku","Mesafeli Satış",99],["Sağlık Hukuku","SGK",99],["Sigorta Hukuku","Trafik",94],["Sigorta Hukuku","Tahkim",98],["Sigorta Hukuku","Mal Sigortası",99],["Sigorta Hukuku","Hayat",99],["Ticaret Hukuku","Fikri Mülkiyet",92],["Ticaret Hukuku","Şirketler",97],["Ticaret Hukuku","Ticari Alacak",98],["Ticaret Hukuku","Acente",99],["Ticaret Hukuku","Taşıma",99],["Ticaret Hukuku","Sözleşme",97],["Kira Hukuku","Kira Tespit",99],["Kira Hukuku","Uyarlama",99],["Kira Hukuku","Temerrüt",97],["Kira Hukuku","Sözleşme",98],["Gayrimenkul Hukuku","Tapu",96],["Gayrimenkul Hukuku","Tescil",99],["Gayrimenkul Hukuku","Mülkiyet",98],["Gayrimenkul Hukuku","Paylaşma",99],["Gayrimenkul Hukuku","Sözleşme",98],["Vergi Hukuku","Tarhiyat",99],["Vergi Hukuku","Ceza",99],["Vergi Hukuku","Beyan",99],["Vergi Hukuku","İade",99],["Vergi Hukuku","Tahsilat",97],["Vergi Hukuku","Yerel Vergi",98],["Miras Hukuku","Mirasçılık",98],["Miras Hukuku","Red",98],["Miras Hukuku","Paylaşma",99],["Miras Hukuku","Gaiplik",99],["İnşaat Hukuku","Kat Karşılığı",98],["İnşaat Hukuku","Geç Teslim",98],["İnşaat Hukuku","Ayıp",99],["İnşaat Hukuku","İmar",99],["İnşaat Hukuku","Taşeron",99],["Bilişim Hukuku","KVKK",96],["Bilişim Hukuku","Erişim",98],["Bilişim Hukuku","Suç",97],["Bilişim Hukuku","Sözleşme",98],["Genel Usul","Geçici Korumalar",98],["Genel Usul","Delil",99],["Genel Usul","Bilirkişi",99],["Genel Usul","Olağanüstü",99],["Genel Usul","Usul",95],["Genel Usul","Vekâlet",98]];

const cats: DocumentCategory[] = ['dilekce','sozlesme','ihtarname','sikayet','beyan','itiraz','takip_talebi','tutanak','vekaletname'];
const catLabel: Record<string,string> = {dilekce:'Dilekçesi',sozlesme:'Sözleşmesi',ihtarname:'İhtarnamesi',sikayet:'Şikayet Dilekçesi',beyan:'Beyanı',itiraz:'İtiraz Dilekçesi',takip_talebi:'İcra Takip Talebi',tutanak:'Tutanağı',vekaletname:'Vekaletnamesi'};
const courtMap: Record<string,[string,string]> = {dilekce:['Asliye Hukuk Mahkemesi','ASLİYE HUKUK MAHKEMESİ'],sozlesme:['Noter','NOTER'],ihtarname:['Noter','NOTER'],sikayet:['Cumhuriyet Başsavcılığı','CUMHURİYET BAŞSAVCILIĞI'],beyan:['Asliye Hukuk Mahkemesi','ASLİYE HUKUK MAHKEMESİ'],itiraz:['Sulh Hukuk Mahkemesi','SULH HUKUK MAHKEMESİ'],takip_talebi:['İcra Müdürlüğü','İCRA MÜDÜRLÜĞÜ'],tutanak:['Arabuluculuk Bürosu','ARABULUCULUK BÜROSU'],vekaletname:['Noter','NOTER']};
const basisMap: Record<string,string[]> = {dilekce:['HMK 119'],sozlesme:['TBK 1'],ihtarname:['TBK 117'],sikayet:['CMK 158'],beyan:['HMK 27'],itiraz:['HMK 341'],takip_talebi:['İİK 58'],tutanak:['HUAK 17'],vekaletname:['HMK 71']};
const variants = ['Ek','Tip A','Tip B','Tip C','Tip D','Tip E','Tip F','Tip G','Tip H','Tip I','Tip J','Tip K','Tip L','Tip M','Tip N','Tip O','Tip P','Tip Q','Tip R','Tip S','Tip T','Tip U','Tip V','Tip W'];

function slugify(s: string): string {
  return s.toLocaleLowerCase('tr-TR').replace(/ı/g,'i').replace(/ç/g,'c').replace(/ş/g,'s').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ö/g,'o').replace(/â/g,'a').replace(/î/g,'i').replace(/û/g,'u').replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
}

const tpl: DocumentTemplate[] = [];
let counter = 0;
for (const [spec, sub, count] of NEED) {
  const ss = slugify(spec).slice(0,16);
  const subSlug = slugify(sub).slice(0,24);
  let made = 0;
  outer: for (const v of variants) {
    for (const cat of cats) {
      if (made >= count) break outer;
      const vs = slugify(v).slice(0,8);
      const title = `${sub} - ${v} ${catLabel[cat]}`;
      const id = `f4_${ss}_${subSlug}_${vs}_${cat.slice(0,3)}_${(counter++).toString(36)}`;
      const [court, courtTitle] = courtMap[cat];
      const basis = basisMap[cat];
      tpl.push(buildTemplate({
        id, title, category: cat, specialization: spec, subSpecialization: sub,
        description: `${title} — taslak şablon.`,
        courtType: court, courtTitle, legalBasis: basis,
        konu: `${title} talep ve hukuki durumu hakkındadır.`,
        facts: 'Müvekkilin somut olay anlatımı burada özetlenecektir.',
        hukuki: basis.join(', ') + ' ve ilgili sair mevzuat.',
        talep: 'Yukarıda izah olunan nedenlerle talebimizin KABULÜ ile yargılama gideri ve vekâlet ücretinin karşı tarafa yükletilmesini saygıyla arz ve talep ederiz.',
        aiHint: `${title} için resmi hukuki Türkçe ile yaz.`,
      }));
      made++;
    }
  }
}

registerTemplates(...tpl);
