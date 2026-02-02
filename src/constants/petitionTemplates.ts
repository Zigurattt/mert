// Turkish Legal Petition Templates and Rules
// Based on: Anayasa m.74, 3071 sayılı Kanun, UYAP/TBB standards

export const PETITION_TYPES = [
  { value: "ihtarname", label: "İhtarname", description: "Resmi uyarı ve ihtar yazısı", needsCourt: false },
  { value: "dava_dilekcesi", label: "Dava Dilekçesi", description: "Mahkemeye açılan dava başvurusu", needsCourt: true },
  { value: "cevap_dilekcesi", label: "Cevap Dilekçesi", description: "Dava dilekçesine karşı savunma", needsCourt: true },
  { value: "beyan_dilekcesi", label: "Beyan Dilekçesi", description: "Ek açıklama ve beyan", needsCourt: true },
  { value: "talep_dilekcesi", label: "Talep Dilekçesi", description: "Resmi makamdan hak talebi", needsCourt: false },
  { value: "istinaf_dilekcesi", label: "İstinaf Dilekçesi", description: "Bölge Adliye Mahkemesi başvurusu", needsCourt: true },
  { value: "temyiz_dilekcesi", label: "Temyiz Dilekçesi", description: "Yargıtay başvurusu", needsCourt: true },
];

export const CASE_TYPES = [
  { value: "is", label: "İş Hukuku", court: "İş Mahkemesi", laws: ["4857 sayılı İş Kanunu", "6331 sayılı İSG Kanunu", "5510 sayılı SGK Kanunu"] },
  { value: "aile", label: "Aile Hukuku", court: "Aile Mahkemesi", laws: ["4721 sayılı TMK", "6284 sayılı Ailenin Korunması Kanunu"] },
  { value: "ceza", label: "Ceza Hukuku", court: "Ceza Mahkemesi", laws: ["5237 sayılı TCK", "5271 sayılı CMK"] },
  { value: "ticaret", label: "Ticaret Hukuku", court: "Asliye Ticaret Mahkemesi", laws: ["6102 sayılı TTK", "6098 sayılı TBK"] },
  { value: "tuketici", label: "Tüketici Hukuku", court: "Tüketici Mahkemesi", laws: ["6502 sayılı TKHK", "Mesafeli Sözleşmeler Yönetmeliği"] },
  { value: "icra", label: "İcra İflas Hukuku", court: "İcra Hukuk Mahkemesi", laws: ["2004 sayılı İİK"] },
  { value: "idare", label: "İdare Hukuku", court: "İdare Mahkemesi", laws: ["2577 sayılı İYUK", "657 sayılı DMK"] },
  { value: "gayrimenkul", label: "Gayrimenkul Hukuku", court: "Asliye Hukuk Mahkemesi", laws: ["4721 sayılı TMK", "634 sayılı Kat Mülkiyeti Kanunu"] },
  { value: "asliye_hukuk", label: "Asliye Hukuk", court: "Asliye Hukuk Mahkemesi", laws: ["6098 sayılı TBK", "6100 sayılı HMK"] },
  { value: "danistay", label: "Danıştay Davası", court: "Danıştay", laws: ["2577 sayılı İYUK", "2575 sayılı Danıştay Kanunu"] },
  { value: "sulh_hukuk", label: "Sulh Hukuku", court: "Sulh Hukuk Mahkemesi", laws: ["6100 sayılı HMK", "4721 sayılı TMK"] },
  { value: "vergi", label: "Vergi Hukuku", court: "Vergi Mahkemesi", laws: ["213 sayılı VUK", "6183 sayılı AATUHK"] },
];

export const WRITING_STYLES = [
  { 
    value: "kisa", 
    label: "Kısa ve Öz", 
    description: "Net, doğrudan anlatım. Sadece olay özeti ve talep." 
  },
  { 
    value: "teknik", 
    label: "Teknik", 
    description: "Detaylı mevzuat atıfları, CMK/HMK madde numaraları." 
  },
  { 
    value: "akademik", 
    label: "Akademik", 
    description: "Doktrin, Yargıtay içtihatları ve kitap atıflarıyla zengin." 
  },
];

export const COURT_TYPES = [
  { value: "asliye_hukuk", label: "Asliye Hukuk Mahkemesi" },
  { value: "asliye_ceza", label: "Asliye Ceza Mahkemesi" },
  { value: "agir_ceza", label: "Ağır Ceza Mahkemesi" },
  { value: "is", label: "İş Mahkemesi" },
  { value: "aile", label: "Aile Mahkemesi" },
  { value: "ticaret", label: "Asliye Ticaret Mahkemesi" },
  { value: "tuketici", label: "Tüketici Mahkemesi" },
  { value: "icra_hukuk", label: "İcra Hukuk Mahkemesi" },
  { value: "idare", label: "İdare Mahkemesi" },
  { value: "vergi", label: "Vergi Mahkemesi" },
  { value: "sulh_hukuk", label: "Sulh Hukuk Mahkemesi" },
  { value: "sulh_ceza", label: "Sulh Ceza Hakimliği" },
  { value: "danistay", label: "Danıştay" },
  { value: "bam", label: "Bölge Adliye Mahkemesi" },
  { value: "yargitay", label: "Yargıtay" },
  { value: "anayasa", label: "Anayasa Mahkemesi" },
];

// Administrative institutions for talep dilekçesi
export const ADMINISTRATIVE_INSTITUTIONS = [
  { value: "belediye", label: "Belediye Başkanlığı" },
  { value: "valilik", label: "Valilik" },
  { value: "kaymakamlik", label: "Kaymakamlık" },
  { value: "sgk", label: "Sosyal Güvenlik Kurumu" },
  { value: "gib", label: "Gelir İdaresi Başkanlığı" },
  { value: "baro", label: "Baro Başkanlığı" },
  { value: "noter", label: "Noterlik" },
  { value: "tapu", label: "Tapu Müdürlüğü" },
  { value: "nufus", label: "Nüfus Müdürlüğü" },
  { value: "meb", label: "Milli Eğitim Müdürlüğü" },
  { value: "saglik", label: "İl Sağlık Müdürlüğü" },
  { value: "calisma", label: "Çalışma ve İş Kurumu" },
  { value: "diger", label: "Diğer" },
];

// Generate petition based on type and data
export function generatePetitionHTML(
  petitionType: string,
  caseType: string,
  writingStyle: string,
  formData: {
    court: string;
    courtCity: string;
    plaintiff: string;
    plaintiffTC: string;
    plaintiffAddress: string;
    plaintiffLawyer?: string;
    defendant: string;
    defendantAddress: string;
    subject: string;
    facts: string;
    legalBasis: string;
    demands: string;
    evidences?: string;
    attachments?: string;
    dosyaNo?: string;
    tebligTarihi?: string;
    institution?: string;
  }
): string {
  const today = new Date();
  const dateStr = today.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  
  const courtHeader = formData.court 
    ? `${formData.courtCity ? formData.courtCity.toUpperCase() + ' ' : ''}${formData.court.toUpperCase()} SAYIN BAŞKANLIĞI'NA`
    : "[MAHKEME ADI] SAYIN BAŞKANLIĞI'NA";

  // Get case type info for law references
  const caseTypeInfo = CASE_TYPES.find(ct => ct.value === caseType);

  let template = "";

  switch (petitionType) {
    case "dava_dilekcesi":
      template = generateDavaDilekcesi(courtHeader, formData, writingStyle, dateStr, caseTypeInfo);
      break;
    case "cevap_dilekcesi":
      template = generateCevapDilekcesi(courtHeader, formData, writingStyle, dateStr, caseTypeInfo);
      break;
    case "istinaf_dilekcesi":
      template = generateIstinafDilekcesi(formData, writingStyle, dateStr, caseTypeInfo);
      break;
    case "temyiz_dilekcesi":
      template = generateTemyizDilekcesi(formData, writingStyle, dateStr, caseTypeInfo);
      break;
    case "talep_dilekcesi":
      template = generateTalepDilekcesi(formData, writingStyle, dateStr);
      break;
    case "ihtarname":
      template = generateIhtarname(formData, writingStyle, dateStr);
      break;
    case "beyan_dilekcesi":
      template = generateBeyanDilekcesi(courtHeader, formData, writingStyle, dateStr);
      break;
    default:
      template = generateDavaDilekcesi(courtHeader, formData, writingStyle, dateStr, caseTypeInfo);
  }

  return template;
}

function generateDavaDilekcesi(
  courtHeader: string,
  formData: any,
  style: string,
  date: string,
  caseTypeInfo?: any
): string {
  const lawReferences = caseTypeInfo?.laws?.join(', ') || '6100 sayılı HMK, 6098 sayılı TBK';
  
  const styleIntro = style === "akademik" 
    ? `<p style="text-align: justify; margin-bottom: 16px;"><em>Doktrinde ve Yargıtay içtihatlarında yerleşik görüşe göre, hukuka aykırı eylemlerden kaynaklanan zararların tazmini anayasal güvence altındadır. Bu bağlamda işbu dava ikame edilmiş olup aşağıda arz edilen hususların değerlendirilmesi talep olunmaktadır.</em></p>`
    : "";

  const legalSection = style === "teknik" 
    ? `<p><em>İlgili Mevzuat: ${lawReferences}</em></p>
       <p><em>Usul hükümleri açısından 6100 sayılı HMK'nın ilgili maddeleri uygulanacaktır.</em></p>`
    : style === "akademik"
    ? `<p><em>Doktrinde de belirtildiği üzere (bkz. Kuru/Arslan/Yılmaz, Medeni Usul Hukuku), ${lawReferences} kapsamında değerlendirilecek konular aşağıda açıklanmıştır.</em></p>
       <p><em>Yargıtay'ın yerleşik içtihatları da bu yöndedir (Bkz. Yargıtay ... Dairesi, E.... K....).</em></p>`
    : "";

  return `
<div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.6; text-align: justify;">
  <p style="text-align: center; font-weight: bold; margin-bottom: 30px; font-size: 14pt;">
    ${courtHeader}
  </p>

  ${styleIntro}

  <table style="width: 100%; margin-bottom: 24px; border-collapse: collapse;">
    <tr>
      <td style="width: 130px; vertical-align: top; padding: 4px 0;"><strong>DAVACI</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.plaintiff || "[Ad Soyad]"}${formData.plaintiffTC ? ` (TC: ${formData.plaintiffTC})` : ""}</td>
    </tr>
    <tr>
      <td style="vertical-align: top; padding: 4px 0;"><strong>ADRES</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.plaintiffAddress || "[Adres]"}</td>
    </tr>
    ${formData.plaintiffLawyer ? `
    <tr>
      <td style="vertical-align: top; padding: 4px 0;"><strong>VEKİLİ</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.plaintiffLawyer}</td>
    </tr>
    ` : ""}
    <tr><td colspan="2" style="height: 12px;"></td></tr>
    <tr>
      <td style="vertical-align: top; padding: 4px 0;"><strong>DAVALI</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.defendant || "[Davalı Ad Soyad / Şirket Adı]"}</td>
    </tr>
    <tr>
      <td style="vertical-align: top; padding: 4px 0;"><strong>ADRES</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.defendantAddress || "[Adres]"}</td>
    </tr>
  </table>

  <p style="margin-bottom: 8px;"><strong>DAVA KONUSU</strong>: ${formData.subject || "[Dava konusu]"}</p>
  
  <p style="margin-bottom: 8px;"><strong>DAVA DEĞERİ</strong>: [Belirtilecek] TL</p>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">AÇIKLAMALAR:</p>

  <div style="margin-bottom: 24px; text-indent: 1.5em;">
    ${formData.facts ? formData.facts.split('\n').map((p: string) => `<p style="margin-bottom: 12px;">${p}</p>`).join('') : "[Olaylar kronolojik sırayla anlatılacaktır. Her paragraf ayrı bir madde olarak düzenlenebilir.]"}
  </div>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">HUKUKİ SEBEPLER:</p>

  <div style="margin-bottom: 24px;">
    ${formData.legalBasis || "[İlgili kanun maddeleri ve içtihatlar]"}
    ${legalSection}
  </div>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">DELİLLER:</p>

  <ol style="margin-bottom: 24px; padding-left: 24px;">
    ${formData.evidences || `
    <li style="margin-bottom: 6px;">Her türlü yasal delil</li>
    <li style="margin-bottom: 6px;">Tanık beyanları (Tanık listesi ayrıca bildirilecektir)</li>
    <li style="margin-bottom: 6px;">Bilirkişi incelemesi</li>
    <li style="margin-bottom: 6px;">Keşif</li>
    <li style="margin-bottom: 6px;">Yemin</li>
    <li style="margin-bottom: 6px;">Karşı tarafın delillerinden lehe olanlar</li>
    `}
  </ol>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">SONUÇ VE İSTEM:</p>

  <div style="margin-bottom: 30px;">
    <p style="margin-bottom: 12px;">Yukarıda arz ve izah edilen nedenlerle;</p>
    <ol style="padding-left: 24px;">
      ${formData.demands ? `<li style="margin-bottom: 8px;">${formData.demands}</li>` : `
      <li style="margin-bottom: 8px;">[Ana talep]</li>
      <li style="margin-bottom: 8px;">[Varsa tali talepler]</li>
      `}
      <li style="margin-bottom: 8px;">Yargılama giderlerinin ve vekalet ücretinin davalı tarafa yükletilmesine,</li>
    </ol>
    <p style="margin-top: 12px;">Karar verilmesini saygılarımla arz ederim.</p>
  </div>

  <p style="text-align: right; margin-top: 50px;">
    ${date}<br/><br/>
    <strong>DAVACI ${formData.plaintiffLawyer ? "VEKİLİ" : ""}</strong><br/><br/>
    ${formData.plaintiffLawyer || formData.plaintiff || "[İmza]"}
  </p>

  ${formData.attachments ? `
  <p style="margin-top: 40px; font-weight: bold;">EKLER:</p>
  <ol style="padding-left: 24px;">
    ${formData.attachments.split('\n').map((att: string, i: number) => `<li>${att || `Ek ${i + 1}`}</li>`).join('')}
  </ol>
  ` : ""}
</div>
  `.trim();
}

function generateCevapDilekcesi(
  courtHeader: string,
  formData: any,
  style: string,
  date: string,
  caseTypeInfo?: any
): string {
  return `
<div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.6; text-align: justify;">
  <p style="text-align: center; font-weight: bold; margin-bottom: 30px; font-size: 14pt;">
    ${courtHeader}
  </p>

  <p style="margin-bottom: 20px;"><strong>DOSYA NO</strong>: ${formData.dosyaNo || "[.... E.]"}</p>

  <table style="width: 100%; margin-bottom: 24px; border-collapse: collapse;">
    <tr>
      <td style="width: 130px; vertical-align: top; padding: 4px 0;"><strong>DAVACI</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.defendant || "[Karşı taraf]"}</td>
    </tr>
    <tr><td colspan="2" style="height: 8px;"></td></tr>
    <tr>
      <td style="vertical-align: top; padding: 4px 0;"><strong>DAVALI</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.plaintiff || "[Müvekkil]"}</td>
    </tr>
    <tr>
      <td style="vertical-align: top; padding: 4px 0;"><strong>ADRES</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.plaintiffAddress || "[Adres]"}</td>
    </tr>
    ${formData.plaintiffLawyer ? `
    <tr>
      <td style="vertical-align: top; padding: 4px 0;"><strong>VEKİLİ</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.plaintiffLawyer}</td>
    </tr>
    ` : ""}
  </table>

  <p style="margin-bottom: 20px;"><strong>KONU</strong>: ${formData.subject || "Davaya karşı cevaplarımızın sunulmasıdır."}</p>

  <p style="margin-bottom: 8px;"><strong>TEBLİĞ TARİHİ</strong>: ${formData.tebligTarihi || "[Dava dilekçesinin tebliğ tarihi]"}</p>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">AÇIKLAMALAR:</p>

  <div style="margin-bottom: 24px;">
    <p style="margin-bottom: 12px;"><strong>1. USULE İLİŞKİN İTİRAZLARIMIZ:</strong></p>
    <p style="margin-bottom: 16px; text-indent: 1.5em;">[Varsa görev, yetki, husumet, dava şartı itirazları]</p>
    
    <p style="margin-bottom: 12px;"><strong>2. ESASA İLİŞKİN CEVAP VE İTİRAZLARIMIZ:</strong></p>
    <div style="text-indent: 1.5em;">
      ${formData.facts || "[Davacı iddialarına karşı savunma ve açıklamalar]"}
    </div>
  </div>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">HUKUKİ SEBEPLER:</p>

  <div style="margin-bottom: 24px;">
    ${formData.legalBasis || "[Hukuki dayanak ve itirazlar]"}
  </div>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">DELİLLER:</p>

  <ol style="margin-bottom: 24px; padding-left: 24px;">
    <li style="margin-bottom: 6px;">Her türlü yasal delil</li>
    <li style="margin-bottom: 6px;">Tanık beyanları</li>
    <li style="margin-bottom: 6px;">Bilirkişi incelemesi</li>
    <li style="margin-bottom: 6px;">Davacının delillerinden lehe olanlar</li>
  </ol>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">SONUÇ VE İSTEM:</p>

  <div style="margin-bottom: 30px;">
    <p style="margin-bottom: 12px;">Yukarıda arz ve izah edilen nedenlerle;</p>
    <ol style="padding-left: 24px;">
      <li style="margin-bottom: 8px;">${formData.demands || "Davanın REDDİNE,"}</li>
      <li style="margin-bottom: 8px;">Yargılama giderlerinin ve vekalet ücretinin davacı tarafa yükletilmesine,</li>
    </ol>
    <p style="margin-top: 12px;">Karar verilmesini saygılarımla arz ederim.</p>
  </div>

  <p style="text-align: right; margin-top: 50px;">
    ${date}<br/><br/>
    <strong>DAVALI VEKİLİ</strong><br/><br/>
    ${formData.plaintiffLawyer || "[İmza]"}
  </p>
</div>
  `.trim();
}

function generateIstinafDilekcesi(
  formData: any,
  style: string,
  date: string,
  caseTypeInfo?: any
): string {
  return `
<div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.6; text-align: justify;">
  <p style="text-align: center; font-weight: bold; margin-bottom: 12px; font-size: 14pt;">
    ……… BÖLGE ADLİYE MAHKEMESİ<br/>
    İLGİLİ HUKUK/CEZA DAİRESİ BAŞKANLIĞI'NA
  </p>
  <p style="text-align: center; margin-bottom: 30px;">
    <em>Sunulmak Üzere</em><br/>
    ${formData.court || "[Yerel Mahkeme Adı]"} BAŞKANLIĞI'NA
  </p>

  <table style="width: 100%; margin-bottom: 20px; border-collapse: collapse;">
    <tr>
      <td style="width: 130px; padding: 4px 0;"><strong>DOSYA NO</strong></td>
      <td style="padding: 4px 0;">: ${formData.dosyaNo || "[.... E. / .... K.]"}</td>
    </tr>
    <tr>
      <td style="padding: 4px 0;"><strong>KARAR TARİHİ</strong></td>
      <td style="padding: 4px 0;">: [Yerel mahkeme karar tarihi]</td>
    </tr>
    <tr>
      <td style="padding: 4px 0;"><strong>TEBLİĞ TARİHİ</strong></td>
      <td style="padding: 4px 0;">: ${formData.tebligTarihi || "[Kararın tebliğ tarihi]"}</td>
    </tr>
  </table>

  <table style="width: 100%; margin: 24px 0; border-collapse: collapse;">
    <tr>
      <td style="width: 150px; vertical-align: top; padding: 4px 0;"><strong>İSTİNAF EDEN</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.plaintiff || "[Ad Soyad]"}</td>
    </tr>
    <tr>
      <td style="vertical-align: top; padding: 4px 0;"><strong>VEKİLİ</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.plaintiffLawyer || "[Avukat Ad Soyad]"}</td>
    </tr>
    <tr><td colspan="2" style="height: 8px;"></td></tr>
    <tr>
      <td style="vertical-align: top; padding: 4px 0;"><strong>KARŞI TARAF</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.defendant || "[Ad Soyad / Kurum]"}</td>
    </tr>
  </table>

  <p style="margin-bottom: 20px;"><strong>KONU</strong>: ${formData.subject || "[Yerel Mahkeme] kararının istinaf incelemesi ile KALDIRILMASI talebidir."}</p>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">İSTİNAF NEDENLERİ:</p>

  <div style="margin-bottom: 24px;">
    <p style="margin-bottom: 12px;"><strong>A) USULE İLİŞKİN İSTİNAF SEBEPLERİ:</strong></p>
    <p style="margin-bottom: 16px; text-indent: 1.5em;">[Varsa usul ihlalleri]</p>
    
    <p style="margin-bottom: 12px;"><strong>B) ESASA İLİŞKİN İSTİNAF SEBEPLERİ:</strong></p>
    <div style="text-indent: 1.5em;">
      ${formData.facts || "[Yerel mahkeme kararının hukuka aykırılık nedenleri maddeler halinde açıklanacaktır]"}
    </div>
  </div>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">HUKUKİ DAYANAK:</p>

  <div style="margin-bottom: 24px;">
    ${formData.legalBasis || "[6100 sayılı HMK'nın istinafa ilişkin 341-360. maddeleri ve ilgili mevzuat]"}
    ${style === "teknik" ? "<p style='margin-top: 12px;'><em>HMK m. 353: Duruşma yapılmadan verilecek kararlar, HMK m. 355: Kamu düzenine aykırılık incelemesi</em></p>" : ""}
  </div>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">SONUÇ VE İSTEM:</p>

  <div style="margin-bottom: 30px;">
    <p style="margin-bottom: 12px;">Yukarıda açıklanan nedenlerle;</p>
    <ol style="padding-left: 24px;">
      <li style="margin-bottom: 8px;">${formData.demands || "Yerel mahkeme kararının KALDIRILARAK yeniden esas hakkında karar verilmesini,"}</li>
      <li style="margin-bottom: 8px;">Yargılama giderlerinin karşı tarafa yükletilmesine karar verilmesini,</li>
    </ol>
    <p style="margin-top: 12px;">Saygılarımla arz ederim.</p>
  </div>

  <p style="text-align: right; margin-top: 50px;">
    ${date}<br/><br/>
    <strong>İSTİNAF EDEN VEKİLİ</strong><br/><br/>
    ${formData.plaintiffLawyer || "[İmza]"}
  </p>
</div>
  `.trim();
}

function generateTemyizDilekcesi(
  formData: any,
  style: string,
  date: string,
  caseTypeInfo?: any
): string {
  return `
<div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.6; text-align: justify;">
  <p style="text-align: center; font-weight: bold; margin-bottom: 12px; font-size: 14pt;">
    YARGITAY İLGİLİ DAİRESİ BAŞKANLIĞI'NA
  </p>
  <p style="text-align: center; margin-bottom: 30px;">
    <em>Sunulmak Üzere</em><br/>
    ……… BÖLGE ADLİYE MAHKEMESİ<br/>
    ……… HUKUK/CEZA DAİRESİ BAŞKANLIĞI'NA
  </p>

  <table style="width: 100%; margin-bottom: 20px; border-collapse: collapse;">
    <tr>
      <td style="width: 130px; padding: 4px 0;"><strong>DOSYA NO</strong></td>
      <td style="padding: 4px 0;">: ${formData.dosyaNo || "[BAM Esas No / BAM Karar No]"}</td>
    </tr>
    <tr>
      <td style="padding: 4px 0;"><strong>KARAR TARİHİ</strong></td>
      <td style="padding: 4px 0;">: [BAM karar tarihi]</td>
    </tr>
    <tr>
      <td style="padding: 4px 0;"><strong>TEBLİĞ TARİHİ</strong></td>
      <td style="padding: 4px 0;">: ${formData.tebligTarihi || "[Kararın tebliğ tarihi]"}</td>
    </tr>
  </table>

  <table style="width: 100%; margin: 24px 0; border-collapse: collapse;">
    <tr>
      <td style="width: 150px; vertical-align: top; padding: 4px 0;"><strong>TEMYİZ EDEN</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.plaintiff || "[Ad Soyad]"}</td>
    </tr>
    <tr>
      <td style="vertical-align: top; padding: 4px 0;"><strong>VEKİLİ</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.plaintiffLawyer || "[Avukat Ad Soyad]"}</td>
    </tr>
    <tr><td colspan="2" style="height: 8px;"></td></tr>
    <tr>
      <td style="vertical-align: top; padding: 4px 0;"><strong>KARŞI TARAF</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.defendant || "[Ad Soyad / Kurum]"}</td>
    </tr>
  </table>

  <p style="margin-bottom: 20px;"><strong>KONU</strong>: ${formData.subject || "Bölge Adliye Mahkemesi kararının usul ve yasaya aykırılığı sebebiyle BOZULMASI talebidir."}</p>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">AÇIKLAMALARIMIZ:</p>

  <div style="margin-bottom: 24px;">
    ${formData.facts || "[Karar özeti ve temyiz gerekçeleri ayrıntılı açıklanacaktır. Yerel mahkeme ve BAM kararlarının özeti verilecektir.]"}
  </div>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">TEMYİZ SEBEPLERİ:</p>

  <div style="margin-bottom: 24px;">
    <p style="margin-bottom: 12px;"><strong>1. HUKUKA AÇIK AYKIRILIK:</strong></p>
    <p style="margin-bottom: 16px; text-indent: 1.5em;">[Açıklanacak]</p>
    
    <p style="margin-bottom: 12px;"><strong>2. USUL HUKUKU AYKIRILIK:</strong></p>
    <p style="margin-bottom: 16px; text-indent: 1.5em;">[Açıklanacak]</p>

    ${formData.legalBasis || ""}
    ${style === "teknik" ? `
    <p style="margin-top: 16px;"><em>5271 sayılı CMK m.289 kapsamında hukuka kesin aykırılık halleri:</em></p>
    <ul style="padding-left: 24px; margin-top: 8px;">
      <li>Mahkemenin kanuna uygun olarak teşekkül etmemiş olması</li>
      <li>Hakimlik görevini yapmaktan kanun gereğince yasaklanmış hakimin karar vermesi</li>
      <li>Geçerli şüphe nedeniyle reddedilmiş hakimin karar vermesi</li>
    </ul>
    ` : ""}
  </div>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">SONUÇ VE İSTEM:</p>

  <div style="margin-bottom: 30px;">
    <p style="margin-bottom: 12px;">Yukarıda açıkladığımız gerekçelerle ve Yargıtay'ın resen gözetilecek nedenleriyle;</p>
    <ol style="padding-left: 24px;">
      <li style="margin-bottom: 8px;">${formData.demands || "Bölge Adliye Mahkemesi kararının BOZULMASINI,"}</li>
      <li style="margin-bottom: 8px;">Gerekirse yerel mahkeme kararının da BOZULMASINI,</li>
    </ol>
    <p style="margin-top: 12px;">Arz ve talep ederiz.</p>
  </div>

  <p style="text-align: right; margin-top: 50px;">
    ${date}<br/><br/>
    <strong>TEMYİZ EDEN VEKİLİ</strong><br/><br/>
    ${formData.plaintiffLawyer || "[İmza]"}
  </p>
</div>
  `.trim();
}

function generateTalepDilekcesi(
  formData: any,
  style: string,
  date: string
): string {
  const institutionName = formData.institution || formData.court || "[KURUM ADI]";
  
  return `
<div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.6; text-align: justify;">
  <p style="text-align: center; font-weight: bold; margin-bottom: 30px; font-size: 14pt;">
    ${institutionName.toUpperCase()} SAYIN BAŞKANLIĞI'NA<br/>
    ${formData.courtCity ? formData.courtCity.toUpperCase() : ""}
  </p>

  <table style="width: 100%; margin-bottom: 24px; border-collapse: collapse;">
    <tr>
      <td style="width: 150px; vertical-align: top; padding: 4px 0;"><strong>TALEP EDEN</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.plaintiff || "[Ad Soyad]"}${formData.plaintiffTC ? ` (TC: ${formData.plaintiffTC})` : ""}</td>
    </tr>
    <tr>
      <td style="vertical-align: top; padding: 4px 0;"><strong>ADRES</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.plaintiffAddress || "[Adres]"}</td>
    </tr>
    <tr>
      <td style="vertical-align: top; padding: 4px 0;"><strong>TELEFON</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: [Telefon numarası]</td>
    </tr>
  </table>

  <p style="margin-bottom: 20px;"><strong>KONU</strong>: ${formData.subject || "[Talep konusu]"}</p>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">AÇIKLAMALAR:</p>

  <div style="margin-bottom: 24px; text-indent: 1.5em;">
    ${formData.facts || "[Talep nedenleri ve açıklamalar detaylı şekilde anlatılacaktır.]"}
  </div>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">SONUÇ VE İSTEM:</p>

  <div style="margin-bottom: 30px;">
    <p style="margin-bottom: 12px;">${formData.demands || "[Talep edilen husus açık ve net şekilde belirtilecektir.]"}</p>
    <p style="margin-top: 16px;">Bilgilerinize sunar, gereğini arz ederim.</p>
  </div>

  <p style="text-align: right; margin-top: 50px;">
    ${date}<br/><br/>
    ${formData.plaintiff || "[Ad Soyad]"}<br/><br/>
    [İmza]
  </p>

  ${formData.attachments ? `
  <p style="margin-top: 40px; font-weight: bold;">EKLER:</p>
  <ol style="padding-left: 24px;">
    ${formData.attachments.split('\n').map((att: string, i: number) => `<li>${att || `Ek ${i + 1}`}</li>`).join('')}
  </ol>
  ` : ""}
</div>
  `.trim();
}

function generateIhtarname(
  formData: any,
  style: string,
  date: string
): string {
  return `
<div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.6; text-align: justify;">
  <p style="text-align: center; font-weight: bold; margin-bottom: 30px; font-size: 16pt; letter-spacing: 4px;">
    İ H T A R N A M E
  </p>

  <table style="width: 100%; margin-bottom: 24px; border-collapse: collapse;">
    <tr>
      <td style="width: 160px; vertical-align: top; padding: 4px 0;"><strong>İHTAR EDEN</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.plaintiff || "[Ad Soyad]"}</td>
    </tr>
    <tr>
      <td style="vertical-align: top; padding: 4px 0;"><strong>ADRES</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.plaintiffAddress || "[Adres]"}</td>
    </tr>
    ${formData.plaintiffLawyer ? `
    <tr>
      <td style="vertical-align: top; padding: 4px 0;"><strong>VEKİLİ</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.plaintiffLawyer}</td>
    </tr>
    ` : ""}
    <tr><td colspan="2" style="height: 12px;"></td></tr>
    <tr>
      <td style="vertical-align: top; padding: 4px 0;"><strong>MUHATAP</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.defendant || "[Muhatap Ad Soyad / Şirket]"}</td>
    </tr>
    <tr>
      <td style="vertical-align: top; padding: 4px 0;"><strong>ADRES</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.defendantAddress || "[Adres]"}</td>
    </tr>
  </table>

  <p style="margin-bottom: 20px;"><strong>İHTARNAME KONUSU</strong>: ${formData.subject || "[İhtar konusu]"}</p>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">AÇIKLAMALAR:</p>

  <div style="margin-bottom: 24px; text-indent: 1.5em;">
    ${formData.facts || "[İhtar nedenleri ve olayların anlatımı. Taraflar arasındaki ilişki, ihlal edilen yükümlülük ve bunun sonuçları detaylı şekilde açıklanacaktır.]"}
  </div>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">İHTAR VE TALEP:</p>

  <div style="margin-bottom: 24px;">
    <p style="margin-bottom: 16px;">${formData.demands || "[Yapılması istenen eylem ve bunun için verilen süre belirtilecektir.]"}</p>
    
    <p style="font-weight: bold;">Aksi takdirde;</p>
    <ul style="padding-left: 24px; margin-top: 8px;">
      <li style="margin-bottom: 6px;">Yasal yollara başvurulacağını,</li>
      <li style="margin-bottom: 6px;">Tüm yargılama masraflarının ve vekalet ücretinin tarafınızdan tahsil edileceğini,</li>
      <li style="margin-bottom: 6px;">Uğranılan zararların faizi ile birlikte talep edileceğini,</li>
    </ul>
    <p style="margin-top: 12px;"><strong>İHTAR EDERİM.</strong></p>
  </div>

  <p style="text-align: right; margin-top: 50px;">
    ${date}<br/><br/>
    <strong>İHTAR EDEN ${formData.plaintiffLawyer ? "VEKİLİ" : ""}</strong><br/><br/>
    ${formData.plaintiffLawyer || formData.plaintiff || "[İmza]"}
  </p>

  <p style="margin-top: 40px; font-size: 10pt; color: #666; text-align: center;">
    <em>İşbu ihtarname, 6098 sayılı Türk Borçlar Kanunu'nun ilgili hükümleri gereğince düzenlenmiştir.</em>
  </p>
</div>
  `.trim();
}

function generateBeyanDilekcesi(
  courtHeader: string,
  formData: any,
  style: string,
  date: string
): string {
  return `
<div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.6; text-align: justify;">
  <p style="text-align: center; font-weight: bold; margin-bottom: 30px; font-size: 14pt;">
    ${courtHeader}
  </p>

  <p style="margin-bottom: 20px;"><strong>DOSYA NO</strong>: ${formData.dosyaNo || "[.... E.]"}</p>

  <table style="width: 100%; margin-bottom: 24px; border-collapse: collapse;">
    <tr>
      <td style="width: 130px; vertical-align: top; padding: 4px 0;"><strong>BEYAN EDEN</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.plaintiff || "[Ad Soyad]"}</td>
    </tr>
    ${formData.plaintiffLawyer ? `
    <tr>
      <td style="vertical-align: top; padding: 4px 0;"><strong>VEKİLİ</strong></td>
      <td style="vertical-align: top; padding: 4px 0;">: ${formData.plaintiffLawyer}</td>
    </tr>
    ` : ""}
  </table>

  <p style="margin-bottom: 20px;"><strong>KONU</strong>: ${formData.subject || "Beyanlarımızın sunulmasıdır."}</p>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">BEYANLARIMIZ:</p>

  <div style="margin-bottom: 24px; text-indent: 1.5em;">
    ${formData.facts || "[Beyan edilecek hususlar maddeler halinde açıklanacaktır.]"}
  </div>

  <p style="margin-top: 24px; margin-bottom: 12px; font-weight: bold; text-decoration: underline;">SONUÇ:</p>

  <div style="margin-bottom: 30px;">
    <p>${formData.demands || "Yukarıdaki beyanlarımızın dosyaya eklenmesini ve değerlendirilmesini saygılarımla arz ederim."}</p>
  </div>

  <p style="text-align: right; margin-top: 50px;">
    ${date}<br/><br/>
    <strong>BEYAN EDEN ${formData.plaintiffLawyer ? "VEKİLİ" : ""}</strong><br/><br/>
    ${formData.plaintiffLawyer || formData.plaintiff || "[İmza]"}
  </p>
</div>
  `.trim();
}

// Legal writing rules reference
export const LEGAL_WRITING_RULES = {
  required: [
    "Başvuru sahibinin adı-soyadı",
    "İmza",
    "İş veya ikamet adresi",
  ],
  format: {
    paper: "Beyaz A4 kağıdı",
    font: "Times New Roman veya benzeri (12-16 punto)",
    ink: "Siyah veya mavi mürekkep",
    lineSpacing: "1.5 satır aralığı",
    margins: "2.5 cm kenar boşlukları",
  },
  style: {
    tone: "Ciddi, resmi ve saygılı üslup",
    clarity: "Açık ve anlaşılır dil",
    brevity: "Kısa ve öz anlatım",
    closingPhrases: [
      "Gereğini arz ederim.",
      "Bilgilerinize sunar, gereğini rica ederim.",
      "Saygılarımla arz ederim.",
    ],
  },
  attachments: {
    format: '"Ek:" başlığı altında numaralandırılır',
    position: "Dilekçenin en sonunda",
  },
};
