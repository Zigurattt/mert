// Turkish Legal Petition Templates and Rules
// Based on: Anayasa m.74, 3071 sayılı Kanun, UYAP/TBB standards

export const PETITION_TYPES = [
  { value: "ihtarname", label: "İhtarname", description: "Resmi uyarı ve ihtar yazısı" },
  { value: "dava_dilekcesi", label: "Dava Dilekçesi", description: "Mahkemeye açılan dava başvurusu" },
  { value: "cevap_dilekcesi", label: "Cevap Dilekçesi", description: "Dava dilekçesine karşı savunma" },
  { value: "beyan_dilekcesi", label: "Beyan Dilekçesi", description: "Ek açıklama ve beyan" },
  { value: "talep_dilekcesi", label: "Talep Dilekçesi", description: "Resmi makamdan hak talebi" },
  { value: "istinaf_dilekcesi", label: "İstinaf Dilekçesi", description: "Bölge Adliye Mahkemesi başvurusu" },
  { value: "temyiz_dilekcesi", label: "Temyiz Dilekçesi", description: "Yargıtay başvurusu" },
];

export const CASE_TYPES = [
  { value: "is", label: "İş Hukuku", court: "İş Mahkemesi" },
  { value: "aile", label: "Aile Hukuku", court: "Aile Mahkemesi" },
  { value: "ceza", label: "Ceza Hukuku", court: "Ceza Mahkemesi" },
  { value: "ticaret", label: "Ticaret Hukuku", court: "Asliye Ticaret Mahkemesi" },
  { value: "tuketici", label: "Tüketici Hukuku", court: "Tüketici Mahkemesi" },
  { value: "icra", label: "İcra İflas Hukuku", court: "İcra Hukuk Mahkemesi" },
  { value: "idare", label: "İdare Hukuku", court: "İdare Mahkemesi" },
  { value: "gayrimenkul", label: "Gayrimenkul Hukuku", court: "Asliye Hukuk Mahkemesi" },
  { value: "asliye_hukuk", label: "Asliye Hukuk", court: "Asliye Hukuk Mahkemesi" },
  { value: "danistay", label: "Danıştay Davası", court: "Danıştay" },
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
  { value: "danistay", label: "Danıştay" },
  { value: "bam", label: "Bölge Adliye Mahkemesi" },
  { value: "yargitay", label: "Yargıtay" },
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
  }
): string {
  const today = new Date();
  const dateStr = today.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  
  const courtHeader = formData.court 
    ? `${formData.courtCity ? formData.courtCity.toUpperCase() + ' ' : ''}${formData.court.toUpperCase()} SAYIN BAŞKANLIĞI'NA`
    : "[MAHKEME ADI] SAYIN BAŞKANLIĞI'NA";

  let template = "";

  switch (petitionType) {
    case "dava_dilekcesi":
      template = generateDavaDilekcesi(courtHeader, formData, writingStyle, dateStr);
      break;
    case "cevap_dilekcesi":
      template = generateCevapDilekcesi(courtHeader, formData, writingStyle, dateStr);
      break;
    case "istinaf_dilekcesi":
      template = generateIstinafDilekcesi(formData, writingStyle, dateStr);
      break;
    case "temyiz_dilekcesi":
      template = generateTemyizDilekcesi(formData, writingStyle, dateStr);
      break;
    case "talep_dilekcesi":
      template = generateTalepDilekcesi(courtHeader, formData, writingStyle, dateStr);
      break;
    case "ihtarname":
      template = generateIhtarname(formData, writingStyle, dateStr);
      break;
    case "beyan_dilekcesi":
      template = generateBeyanDilekcesi(courtHeader, formData, writingStyle, dateStr);
      break;
    default:
      template = generateDavaDilekcesi(courtHeader, formData, writingStyle, dateStr);
  }

  return template;
}

function generateDavaDilekcesi(
  courtHeader: string,
  formData: any,
  style: string,
  date: string
): string {
  const styleNote = style === "akademik" 
    ? "<!-- Akademik üslup: Doktrin ve içtihat referansları eklenmiştir -->"
    : style === "teknik"
    ? "<!-- Teknik üslup: Mevzuat atıfları detaylıdır -->"
    : "<!-- Kısa üslup: Net ve doğrudan anlatım -->";

  return `
<div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5;">
  ${styleNote}
  <p style="text-align: center; font-weight: bold; margin-bottom: 24px;">
    ${courtHeader}
  </p>

  <table style="width: 100%; margin-bottom: 20px;">
    <tr>
      <td style="width: 120px; vertical-align: top;"><strong>DAVACI</strong></td>
      <td style="vertical-align: top;">: ${formData.plaintiff || "[Ad Soyad]"}${formData.plaintiffTC ? ` (TC: ${formData.plaintiffTC})` : ""}<br/>
      ${formData.plaintiffAddress || "[Adres]"}</td>
    </tr>
    ${formData.plaintiffLawyer ? `
    <tr>
      <td style="vertical-align: top;"><strong>VEKİLİ</strong></td>
      <td style="vertical-align: top;">: ${formData.plaintiffLawyer}</td>
    </tr>
    ` : ""}
    <tr>
      <td style="vertical-align: top;"><strong>DAVALI</strong></td>
      <td style="vertical-align: top;">: ${formData.defendant || "[Davalı Ad Soyad / Şirket Adı]"}<br/>
      ${formData.defendantAddress || "[Adres]"}</td>
    </tr>
  </table>

  <p><strong>KONU</strong>: ${formData.subject || "[Dava konusu]"}</p>

  <p style="margin-top: 20px;"><strong>AÇIKLAMALAR:</strong></p>

  <div style="text-align: justify; margin-bottom: 20px;">
    ${formData.facts || "[Olaylar kronolojik sırayla anlatılacaktır]"}
  </div>

  <p style="margin-top: 20px;"><strong>HUKUKİ SEBEPLER:</strong></p>

  <div style="text-align: justify; margin-bottom: 20px;">
    ${formData.legalBasis || "[İlgili kanun maddeleri ve içtihatlar]"}
    ${style === "teknik" ? "<br/><br/><em>İlgili Mevzuat:</em><br/>- 6100 sayılı HMK<br/>- 4857 sayılı İş Kanunu<br/>- 6098 sayılı TBK" : ""}
    ${style === "akademik" ? "<br/><br/><em>Doktrinde ve Yargıtay içtihatlarında yerleşik görüşe göre...</em>" : ""}
  </div>

  <p style="margin-top: 20px;"><strong>DELİLLER:</strong></p>

  <ol style="margin-bottom: 20px;">
    ${formData.evidences || `
    <li>Her türlü yasal delil</li>
    <li>Tanık beyanları</li>
    <li>Bilirkişi incelemesi</li>
    <li>Keşif</li>
    <li>Yemin</li>
    `}
  </ol>

  <p style="margin-top: 20px;"><strong>SONUÇ VE İSTEM:</strong></p>

  <div style="text-align: justify; margin-bottom: 20px;">
    Yukarıda arz ve izah edilen nedenlerle;<br/><br/>
    ${formData.demands || "[Talepler]"}<br/><br/>
    Yargılama giderlerinin ve vekalet ücretinin davalı tarafa yükletilmesine karar verilmesini saygılarımla arz ederim.
  </div>

  <p style="text-align: right; margin-top: 40px;">
    ${date}<br/><br/>
    <strong>DAVACI ${formData.plaintiffLawyer ? "VEKİLİ" : ""}</strong><br/>
    ${formData.plaintiffLawyer || formData.plaintiff || "[İmza]"}
  </p>

  ${formData.attachments ? `
  <p style="margin-top: 30px;"><strong>EKLER:</strong></p>
  <ol>
    ${formData.attachments}
  </ol>
  ` : ""}
</div>
  `.trim();
}

function generateCevapDilekcesi(
  courtHeader: string,
  formData: any,
  style: string,
  date: string
): string {
  return `
<div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5;">
  <p style="text-align: center; font-weight: bold; margin-bottom: 24px;">
    ${courtHeader}
  </p>

  <p style="margin-bottom: 16px;"><strong>DOSYA NO:</strong> [Esas No]</p>

  <table style="width: 100%; margin-bottom: 20px;">
    <tr>
      <td style="width: 120px; vertical-align: top;"><strong>DAVACI</strong></td>
      <td style="vertical-align: top;">: ${formData.defendant || "[Karşı taraf]"}</td>
    </tr>
    <tr>
      <td style="vertical-align: top;"><strong>DAVALI</strong></td>
      <td style="vertical-align: top;">: ${formData.plaintiff || "[Müvekkil]"}<br/>
      ${formData.plaintiffAddress || "[Adres]"}</td>
    </tr>
    ${formData.plaintiffLawyer ? `
    <tr>
      <td style="vertical-align: top;"><strong>VEKİLİ</strong></td>
      <td style="vertical-align: top;">: ${formData.plaintiffLawyer}</td>
    </tr>
    ` : ""}
  </table>

  <p><strong>KONU</strong>: ${formData.subject || "Davaya karşı cevaplarımızın sunulmasıdır."}</p>

  <p style="margin-top: 20px;"><strong>AÇIKLAMALAR:</strong></p>

  <div style="text-align: justify; margin-bottom: 20px;">
    ${formData.facts || "[Davacı iddialarına karşı savunma ve açıklamalar]"}
  </div>

  <p style="margin-top: 20px;"><strong>HUKUKİ SEBEPLER:</strong></p>

  <div style="text-align: justify; margin-bottom: 20px;">
    ${formData.legalBasis || "[Hukuki dayanak ve itirazlar]"}
  </div>

  <p style="margin-top: 20px;"><strong>DELİLLER:</strong></p>

  <ol style="margin-bottom: 20px;">
    <li>Her türlü yasal delil</li>
    <li>Tanık beyanları</li>
    <li>Bilirkişi incelemesi</li>
  </ol>

  <p style="margin-top: 20px;"><strong>SONUÇ VE İSTEM:</strong></p>

  <div style="text-align: justify; margin-bottom: 20px;">
    Yukarıda arz ve izah edilen nedenlerle;<br/><br/>
    ${formData.demands || "Davanın REDDİNE,"}<br/><br/>
    Yargılama giderlerinin ve vekalet ücretinin davacı tarafa yükletilmesine karar verilmesini saygılarımla arz ederim.
  </div>

  <p style="text-align: right; margin-top: 40px;">
    ${date}<br/><br/>
    <strong>DAVALI VEKİLİ</strong><br/>
    ${formData.plaintiffLawyer || "[İmza]"}
  </p>
</div>
  `.trim();
}

function generateIstinafDilekcesi(
  formData: any,
  style: string,
  date: string
): string {
  return `
<div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5;">
  <p style="text-align: center; font-weight: bold; margin-bottom: 8px;">
    ……… BÖLGE ADLİYE MAHKEMESİ<br/>
    İLGİLİ HUKUK DAİRESİ BAŞKANLIĞI'NA
  </p>
  <p style="text-align: center; margin-bottom: 24px;">
    <em>Gönderilmek Üzere</em><br/>
    ${formData.court || "[Yerel Mahkeme Adı]"} BAŞKANLIĞI'NA
  </p>

  <p><strong>DOSYA NO:</strong> [Esas No] / [Karar No]</p>

  <table style="width: 100%; margin: 20px 0;">
    <tr>
      <td style="width: 140px; vertical-align: top;"><strong>İSTİNAF EDEN</strong></td>
      <td style="vertical-align: top;">: ${formData.plaintiff || "[Ad Soyad]"}</td>
    </tr>
    <tr>
      <td style="vertical-align: top;"><strong>VEKİLİ</strong></td>
      <td style="vertical-align: top;">: ${formData.plaintiffLawyer || "[Avukat Ad Soyad]"}</td>
    </tr>
    <tr>
      <td style="vertical-align: top;"><strong>KARŞI TARAF</strong></td>
      <td style="vertical-align: top;">: ${formData.defendant || "[Ad Soyad / Kurum]"}</td>
    </tr>
  </table>

  <p><strong>KONU</strong>: ${formData.subject || "[Yerel Mahkeme] kararının istinaf incelemesi ile KALDIRILMASI talebidir."}</p>

  <p><strong>TEBLİĞ TARİHİ:</strong> [Kararın tebliğ tarihi]</p>

  <p style="margin-top: 20px;"><strong>İSTİNAF NEDENLERİ:</strong></p>

  <div style="text-align: justify; margin-bottom: 20px;">
    ${formData.facts || "[Yerel mahkeme kararının hukuka aykırılık nedenleri maddeler halinde açıklanacaktır]"}
  </div>

  <p style="margin-top: 20px;"><strong>HUKUKİ DAYANAK:</strong></p>

  <div style="text-align: justify; margin-bottom: 20px;">
    ${formData.legalBasis || "[6100 sayılı HMK'nın istinafa ilişkin hükümleri ve ilgili mevzuat]"}
  </div>

  <p style="margin-top: 20px;"><strong>SONUÇ VE İSTEM:</strong></p>

  <div style="text-align: justify; margin-bottom: 20px;">
    Yukarıda açıklanan nedenlerle;<br/><br/>
    ${formData.demands || "Yerel mahkeme kararının KALDIRILARAK yeniden esas hakkında karar verilmesini,"}<br/><br/>
    Yargılama giderlerinin karşı tarafa yükletilmesine karar verilmesini saygılarımla arz ederim.
  </div>

  <p style="text-align: right; margin-top: 40px;">
    ${date}<br/><br/>
    <strong>İSTİNAF EDEN VEKİLİ</strong><br/>
    ${formData.plaintiffLawyer || "[İmza]"}
  </p>
</div>
  `.trim();
}

function generateTemyizDilekcesi(
  formData: any,
  style: string,
  date: string
): string {
  return `
<div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5;">
  <p style="text-align: center; font-weight: bold; margin-bottom: 8px;">
    YARGITAY İLGİLİ DAİRESİ BAŞKANLIĞI'NA
  </p>
  <p style="text-align: center; margin-bottom: 24px;">
    <em>Gönderilmek Üzere</em><br/>
    ……… BÖLGE ADLİYE MAHKEMESİ …… DAİRESİ'NE
  </p>

  <p><strong>DOSYA NO:</strong> [BAM Esas No] / [BAM Karar No]</p>

  <table style="width: 100%; margin: 20px 0;">
    <tr>
      <td style="width: 140px; vertical-align: top;"><strong>TEMYİZ EDEN</strong></td>
      <td style="vertical-align: top;">: ${formData.plaintiff || "[Ad Soyad]"}</td>
    </tr>
    <tr>
      <td style="vertical-align: top;"><strong>VEKİLİ</strong></td>
      <td style="vertical-align: top;">: ${formData.plaintiffLawyer || "[Avukat Ad Soyad]"}</td>
    </tr>
    <tr>
      <td style="vertical-align: top;"><strong>KARŞI TARAF</strong></td>
      <td style="vertical-align: top;">: ${formData.defendant || "[Ad Soyad / Kurum]"}</td>
    </tr>
  </table>

  <p><strong>KONU</strong>: ${formData.subject || "Bölge Adliye Mahkemesi kararının usul ve yasaya aykırılığı sebebiyle BOZULMASI talebidir."}</p>

  <p style="margin-top: 20px;"><strong>AÇIKLAMALARIMIZ:</strong></p>

  <div style="text-align: justify; margin-bottom: 20px;">
    ${formData.facts || "[Karar özeti ve temyiz gerekçeleri ayrıntılı açıklanacaktır]"}
  </div>

  <p style="margin-top: 20px;"><strong>TEMYİZ SEBEPLERİ:</strong></p>

  <div style="text-align: justify; margin-bottom: 20px;">
    ${formData.legalBasis || "[Hükmün hangi yönlerden hukuka aykırı olduğu, kanun maddeleri ve içtihat örnekleriyle açıklanacaktır]"}
    ${style === "teknik" ? "<br/><br/>CMK m.289 çerçevesinde hukuka kesin aykırılık halleri..." : ""}
  </div>

  <p style="margin-top: 20px;"><strong>SONUÇ VE İSTEM:</strong></p>

  <div style="text-align: justify; margin-bottom: 20px;">
    Yukarıda açıkladığımız gerekçelerle ve Yargıtay'ın resen gözetilecek nedenleriyle;<br/><br/>
    ${formData.demands || "Bölge Adliye Mahkemesi kararının BOZULMASINI,"}<br/><br/>
    Arz ve talep ederiz.
  </div>

  <p style="text-align: right; margin-top: 40px;">
    ${date}<br/><br/>
    <strong>TEMYİZ EDEN VEKİLİ</strong><br/>
    ${formData.plaintiffLawyer || "[İmza]"}
  </p>
</div>
  `.trim();
}

function generateTalepDilekcesi(
  courtHeader: string,
  formData: any,
  style: string,
  date: string
): string {
  return `
<div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5;">
  <p style="text-align: center; font-weight: bold; margin-bottom: 24px;">
    ${courtHeader}
  </p>

  <table style="width: 100%; margin-bottom: 20px;">
    <tr>
      <td style="width: 140px; vertical-align: top;"><strong>TALEP EDEN</strong></td>
      <td style="vertical-align: top;">: ${formData.plaintiff || "[Ad Soyad]"}${formData.plaintiffTC ? ` (TC: ${formData.plaintiffTC})` : ""}<br/>
      ${formData.plaintiffAddress || "[Adres]"}</td>
    </tr>
  </table>

  <p><strong>KONU</strong>: ${formData.subject || "[Talep konusu]"}</p>

  <p style="margin-top: 20px;"><strong>AÇIKLAMALAR:</strong></p>

  <div style="text-align: justify; margin-bottom: 20px;">
    ${formData.facts || "[Talep nedenleri ve açıklamalar]"}
  </div>

  <p style="margin-top: 20px;"><strong>SONUÇ VE İSTEM:</strong></p>

  <div style="text-align: justify; margin-bottom: 20px;">
    ${formData.demands || "[Talep edilen husus]"}<br/><br/>
    Bilgilerinize sunar, gereğini arz ederim.
  </div>

  <p style="text-align: right; margin-top: 40px;">
    ${date}<br/><br/>
    ${formData.plaintiff || "[Ad Soyad]"}<br/>
    [İmza]
  </p>

  ${formData.attachments ? `
  <p style="margin-top: 30px;"><strong>EKLER:</strong></p>
  <ol>
    ${formData.attachments}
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
<div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5;">
  <p style="text-align: center; font-weight: bold; margin-bottom: 24px;">
    İ H T A R N A M E
  </p>

  <table style="width: 100%; margin-bottom: 20px;">
    <tr>
      <td style="width: 160px; vertical-align: top;"><strong>İHTAR EDEN</strong></td>
      <td style="vertical-align: top;">: ${formData.plaintiff || "[Ad Soyad]"}<br/>
      ${formData.plaintiffAddress || "[Adres]"}</td>
    </tr>
    ${formData.plaintiffLawyer ? `
    <tr>
      <td style="vertical-align: top;"><strong>VEKİLİ</strong></td>
      <td style="vertical-align: top;">: ${formData.plaintiffLawyer}</td>
    </tr>
    ` : ""}
    <tr>
      <td style="vertical-align: top;"><strong>MUHATAP</strong></td>
      <td style="vertical-align: top;">: ${formData.defendant || "[Muhatap Ad Soyad / Şirket]"}<br/>
      ${formData.defendantAddress || "[Adres]"}</td>
    </tr>
  </table>

  <p><strong>KONU</strong>: ${formData.subject || "[İhtar konusu]"}</p>

  <p style="margin-top: 20px;"><strong>AÇIKLAMALAR:</strong></p>

  <div style="text-align: justify; margin-bottom: 20px;">
    ${formData.facts || "[İhtar nedenleri ve olayların anlatımı]"}
  </div>

  <p style="margin-top: 20px;"><strong>İHTAR:</strong></p>

  <div style="text-align: justify; margin-bottom: 20px;">
    ${formData.demands || "[Yapılması istenen eylem ve süre]"}<br/><br/>
    Aksi takdirde yasal yollara başvurulacağını ve tüm masrafların tarafınıza yükleneceğini ihtar ederim.
  </div>

  <p style="text-align: right; margin-top: 40px;">
    ${date}<br/><br/>
    <strong>İHTAR EDEN ${formData.plaintiffLawyer ? "VEKİLİ" : ""}</strong><br/>
    ${formData.plaintiffLawyer || formData.plaintiff || "[İmza]"}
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
<div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5;">
  <p style="text-align: center; font-weight: bold; margin-bottom: 24px;">
    ${courtHeader}
  </p>

  <p style="margin-bottom: 16px;"><strong>DOSYA NO:</strong> [Esas No]</p>

  <table style="width: 100%; margin-bottom: 20px;">
    <tr>
      <td style="width: 120px; vertical-align: top;"><strong>BEYAN EDEN</strong></td>
      <td style="vertical-align: top;">: ${formData.plaintiff || "[Ad Soyad]"}</td>
    </tr>
    ${formData.plaintiffLawyer ? `
    <tr>
      <td style="vertical-align: top;"><strong>VEKİLİ</strong></td>
      <td style="vertical-align: top;">: ${formData.plaintiffLawyer}</td>
    </tr>
    ` : ""}
  </table>

  <p><strong>KONU</strong>: ${formData.subject || "Beyanlarımızın sunulmasıdır."}</p>

  <p style="margin-top: 20px;"><strong>BEYANLARIMIZ:</strong></p>

  <div style="text-align: justify; margin-bottom: 20px;">
    ${formData.facts || "[Beyan edilecek hususlar]"}
  </div>

  <p style="margin-top: 20px;"><strong>SONUÇ:</strong></p>

  <div style="text-align: justify; margin-bottom: 20px;">
    ${formData.demands || "Yukarıdaki beyanlarımızın dosyaya eklenmesini saygılarımla arz ederim."}
  </div>

  <p style="text-align: right; margin-top: 40px;">
    ${date}<br/><br/>
    <strong>BEYAN EDEN ${formData.plaintiffLawyer ? "VEKİLİ" : ""}</strong><br/>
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
