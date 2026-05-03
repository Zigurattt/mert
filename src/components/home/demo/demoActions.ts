import {
  PlusCircle, MessageSquare, CalendarPlus, FileDown, CheckCircle2, XCircle,
  Send, Search, Filter, Upload, CreditCard, Video, Phone, Mail, Eye,
  FileText, Sparkles, UserPlus, Settings, Bell, Edit3, Download, Lock,
  Briefcase, Scale, type LucideIcon,
} from "lucide-react";

export interface DemoAction {
  icon: LucideIcon;
  title: string;
  description: string;
}

export const DEMO_ACTIONS: Record<string, DemoAction> = {
  "new-case": {
    icon: PlusCircle,
    title: "Yeni Dava / Dosya Aç",
    description:
      "Bu butona tıkladığınızda dava türü ve tarafları seçerek dijital dava klasörü açabilirsiniz. AI yardımıyla başlık ve özet otomatik üretilir, tüm belgeler KVKK uyumlu olarak şifrelenir.",
  },
  "new-request": {
    icon: Sparkles,
    title: "Yeni Danışmanlık Talebi",
    description:
      "Hukuki sorununuzu kısa bir form ile anlatırsınız. Sistem AAÜT uyumlu ön değerlendirme yapar; ardından alfabetik avukat dizininden seçtiğiniz avukata Strateji Görüşmesi Talebi gönderirsiniz.",
  },
  "accept-request": {
    icon: CheckCircle2,
    title: "Talebi Kabul Et",
    description:
      "Müvekkilin gönderdiği Strateji Görüşmesi Talebini kabul edersiniz. Onay sonrası şifreli mesajlaşma ve randevu takvimi açılır; ön değerlendirme görüşmesi planlanır.",
  },
  "decline-request": {
    icon: XCircle,
    title: "Talebi Reddet",
    description:
      "Talebi nazikçe reddedersiniz. Aylık 3 reddetme hakkınız vardır; reddetme nedeni müvekkille paylaşılmaz, sadece sistem kaydında tutulur.",
  },
  "send-message": {
    icon: Send,
    title: "Mesaj Gönder",
    description:
      "Avukat–müvekkil arasında uçtan uca şifreli mesaj gönderirsiniz. Mesajlaşma yalnızca eşleşme ve ön ödeme tamamlandıktan sonra açılır; tüm içerikler KVKK kapsamında saklanır.",
  },
  "schedule-appointment": {
    icon: CalendarPlus,
    title: "Randevu Oluştur",
    description:
      "Cal.com tarzı 6 aşamalı randevu akışı başlar: tarih seçimi → hizmet sözleşmesi → ödeme planı → onay → görüşme linki. Görüşme linki yalnızca kalan bakiye ödendikten sonra açılır.",
  },
  "join-meeting": {
    icon: Video,
    title: "Görüşmeye Katıl",
    description:
      "Yerleşik video konferans odasına girersiniz. KVKK bildirimleriyle başlayan kayıt, HMAC imzalı transkript üretir ve doğrulama kodu (VRF-XXX) ile arşivlenir.",
  },
  "upload-doc": {
    icon: Upload,
    title: "Belge Yükle",
    description:
      "UYAP uyumlu belgelerinizi sürükleyip bırakırsınız. Tüm dosyalar 3 katmanlı antivirüs taramasından geçer; imzalı URL'ler 15 dakika sonra geçersiz olur.",
  },
  "download-doc": {
    icon: Download,
    title: "Belgeyi İndir",
    description:
      "Belge için kısa süreli (15 dk) güvenli imzalı bir indirme bağlantısı oluşturulur. İşlem KVKK kayıt defterine yazılır.",
  },
  "pay-now": {
    icon: CreditCard,
    title: "Ödemeyi Yap",
    description:
      "iyzico üzerinden 3D Secure ödeme akışı başlar. Tutar escrow'da tutulur ve dava adımı tamamlandığında avukata serbest bırakılır; itiraz olmazsa 48 saatte otomatik aktarılır.",
  },
  "view-invoice": {
    icon: FileText,
    title: "Faturayı Görüntüle",
    description:
      "Hizmet kalemleri, banka/POS bedeli (%2.5) ve KDV açık şekilde listelenir. Fatura PDF olarak indirilir veya e-posta ile gönderilir.",
  },
  "search-lawyer": {
    icon: Search,
    title: "Avukat Ara",
    description:
      "Şehir ve uzmanlık alanına göre alfabetik sırada avukatları görürsünüz. TBB reklam yasağına uygun olarak fiyat, yıldız veya başarı oranı gösterilmez.",
  },
  "select-lawyer": {
    icon: UserPlus,
    title: "Bu Avukatı Seç",
    description:
      "Seçtiğiniz avukata Strateji Görüşmesi Talebi gönderirsiniz. Talep 72 saat içinde yanıtlanmazsa otomatik olarak iptal edilir.",
  },
  "view-profile": {
    icon: Eye,
    title: "Avukat Profili (Rehber)",
    description:
      "Avukatın baro kaydı, uzmanlık alanları ve yayınladığı bilgi makalelerini içeren TBB uyumlu Dijital Kartvizit + Bilgi Bankası açılır.",
  },
  "filter": {
    icon: Filter,
    title: "Filtrele",
    description:
      "Şehir, dava türü ve tarih aralığına göre listeyi daraltırsınız. Tüm filtreler URL'ye yazılır; bağlantıyı kaydederek aynı görünüme dönebilirsiniz.",
  },
  "edit-profile": {
    icon: Edit3,
    title: "Profili Düzenle",
    description:
      "Profil bilgilerinizi güncellersiniz. Avukat adı, biyografi ve hizmet metinleri TBB reklam yasağı filtrelerinden geçer (yasak ifadeler hem istemcide hem veritabanında engellenir).",
  },
  "notifications": {
    icon: Bell,
    title: "Bildirimler",
    description:
      "Tüm sistem bildirimlerinizi (yeni talep, ödeme, randevu hatırlatma, mesaj) kronolojik olarak görürsünüz.",
  },
  "settings": {
    icon: Settings,
    title: "Ayarlar",
    description:
      "Hesap, gizlilik (KVKK), bildirim tercihleri, MFA ve banka/IBAN bilgilerinizi yönetirsiniz. IBAN AES-256 ile şifrelenerek saklanır.",
  },
  "video-call": {
    icon: Phone,
    title: "Sesli/Görüntülü Ara",
    description:
      "Avukatınızla anında sesli veya görüntülü görüşme başlatırsınız. Görüşme süresi randevuda belirlenen sürenin üstüne çıkarsa ek dakikalar otomatik faturaya eklenir.",
  },
  "ai-summary": {
    icon: Sparkles,
    title: "AI Özet Oluştur",
    description:
      "Dava dosyanızdaki belgelerden Lovable AI ile özet, kronoloji ve risk analizi üretilir. Çıktılar taslaktır; nihai metin avukat onayıyla kullanılır.",
  },
  "view-case": {
    icon: Briefcase,
    title: "Dava Detayını Aç",
    description:
      "Dosya numarası, mahkeme, taraflar, duruşma takvimi, görevler, notlar ve zaman çizelgesi tek ekranda görünür.",
  },
  "view-roadmap": {
    icon: Scale,
    title: "Hukuki Yol Haritasını Gör",
    description:
      "Davanız için adım adım yol haritası: hangi belgeler gerekli, hangi sürelere uyulmalı, tahmini maliyet ve süre — hepsi AAÜT 2025-2026 baz alınarak gösterilir.",
  },
  "lock-info": {
    icon: Lock,
    title: "Eşleşme Sonrası Açılır",
    description:
      "Bu özellik, müvekkil ve avukat eşleştikten ve ön ödeme tamamlandıktan sonra otomatik açılır. KVKK ve müvekkil mahremiyeti gereği önceden erişilemez.",
  },

  // ─── Sidebar nav action explainers ────────────────────────────────────
  "workspace-clients":   { icon: Briefcase, title: "Müvekkillerim",            description: "Tüm müvekkillerinizi tek listede görür, dosya geçmişlerine ve iletişim notlarına erişirsiniz." },
  "workspace-hearings":  { icon: Scale,     title: "Duruşmalar & Süreler",     description: "Yaklaşan duruşmalarınız ve yasal süreleriniz tek takvimde toplanır; otomatik hatırlatmalar e-posta ve SMS ile gönderilir." },
  "workspace-services":  { icon: Briefcase, title: "Hizmet Kataloğum",         description: "Sunduğunuz hizmetleri (görüşme, sözleşme inceleme vs.) AAÜT minimumlarıyla listelersiniz; müvekkil sayfanızda bu kalemlerden seçer." },
  "pipeline-offers":     { icon: Send,      title: "Ön Değerlendirmelerim",    description: "Müvekkillere ilettiğiniz ön değerlendirme yanıtlarını ve durumlarını takip edersiniz." },
  "pipeline-strategy":   { icon: Sparkles,  title: "Stratejik Görüşmeler",     description: "Onaylı stratejik görüşmelerinizi yönetir, görüşme öncesi belge ve gündem paylaşırsınız." },
  "pipeline-plans":      { icon: CreditCard,title: "Plan Önerileri",           description: "Müvekkille çift onaylı ödeme planı önerirsiniz; karşı taraf onaylayınca taksitler escrow'a bağlanır." },
  "schedule-calendar":   { icon: FileText,  title: "Takvim",                   description: "Tüm randevu, duruşma ve görevlerinizi tek takvimde görürsünüz; haftalık/aylık görünüm desteklenir." },
  "schedule-gcal":       { icon: FileText,  title: "Google Takvim Entegrasyonu", description: "Google Takviminizi bağlayın; randevular iki yönlü senkronize edilir, çakışmalar engellenir." },
  "schedule-availability": { icon: FileText, title: "Müsaitlik",               description: "Hangi gün/saatlerde randevu kabul ettiğinizi belirlersiniz; müvekkiller yalnızca müsait slotları görebilir." },
  "tools-petition":      { icon: FileText,  title: "Dilekçe & Sözleşme Üreteci", description: "AI destekli A4 editör ile 7 farklı belge türünde Times/Arial 12pt taslak üretirsiniz; çıktı sizin onayınızdan sonra geçerlidir." },
  "tools-research":      { icon: FileText,  title: "Emsal Karar Arama",        description: "Yargıtay/Danıştay kararlarında semantik arama; ilgili paragraflar vurgulanır ve atıf bilgileri kopyalanabilir." },
  "tools-contract":      { icon: FileText,  title: "Sözleşme Analizi",         description: "Yüklediğiniz sözleşmeyi AI risk skorları ve madde özetleriyle analiz eder; kritik hükümleri işaretler." },
  "tools-transcript":    { icon: FileText,  title: "Transkript Doğrulama",     description: "VRF-XXX kodu veya HMAC-SHA256 imzasıyla görüşme transkriptlerinin orijinalliğini doğrularsınız." },
  "tools-academic":      { icon: FileText,  title: "Akademik Bilgi Notu",      description: "Müvekkile sunulacak akademik tonda bilgilendirme notu üretir; KVKK ve TBB uyumlu şablonla dışa aktarır." },
  "tools-mediation":     { icon: FileText,  title: "Arabuluculuk Modülü",      description: "Arabuluculuk süreci için tutanak ve anlaşma belgelerini hazır şablonlarla oluşturursunuz." },
  "finance-payouts":     { icon: CreditCard,title: "Haftalık Hakediş",         description: "Cuma günleri serbest bırakılan escrow tutarları otomatik toplanır; admin EFT'yi gerçekleştirince 'Aktarıldı' olur." },
  "finance-kyc":         { icon: Lock,      title: "KYC / Finansal Profil",    description: "IBAN ve vergi numaranız AES-256 ile şifrelenir; admin doğrulamasından sonra ödeme almaya başlarsınız." },
  "finance-subscription":{ icon: Sparkles,  title: "Abonelik & Paketler",      description: "SaaS paketleri yazılım özelliklerini açar; ücretli sıralama veya öne çıkarma YOKTUR — bu TBB uyumu gereğidir." },
  "matters-requests":    { icon: FileText,  title: "Talep & Ön Değerlendirmeler", description: "Avukatlara gönderdiğiniz talepleri ve aldığınız ön değerlendirme yanıtlarını izlersiniz." },
  "matters-strategy":    { icon: Sparkles,  title: "Stratejik Görüşmelerim",   description: "Planlanmış ve tamamlanmış stratejik görüşmelerinizi tek liste hâlinde görür, transkriptlerine erişirsiniz." },
  "finance-plans":       { icon: CreditCard,title: "Ödeme Planlarım",          description: "Avukatınızla anlaştığınız taksit planlarını görür, ödeme gününde tek tıkla ödersiniz." },
  "settings":            { icon: Settings,  title: "Hesap Ayarları",           description: "Profil, gizlilik (KVKK), bildirim, MFA ve banka/IBAN bilgilerinizi yönetirsiniz." },
  "help":                { icon: Search,    title: "Yardım Merkezi",           description: "SSS, video rehberler ve canlı destek bağlantısı tek ekranda toplanır." },
  "panel-info-overview": { icon: Eye,       title: "Genel Bakış Sayfası",      description: "Bu sayfa size özel KPI'ları, son etkinlikleri ve kısa yolları toparlar; demo veriler sizinkine göre güncellenir." },
};
