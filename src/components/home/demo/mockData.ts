import {
  LayoutDashboard, Inbox, Briefcase, CalendarDays, MessageSquare,
  Wallet, FileText, User, Search, PlusCircle, Scale, Users,
  CalendarCheck, Calendar, Clock, Send, Sparkles, CreditCard,
  ShieldCheck, Zap, FileSignature, BookOpen, Video,
  Settings, HelpCircle, type LucideIcon,
} from "lucide-react";

export interface DemoSidebarChild {
  key: string;
  label: string;
  icon: LucideIcon;
}

export interface DemoSidebarItem {
  key: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
  highlight?: boolean;
  children?: DemoSidebarChild[];
}

export const LAWYER_SIDEBAR: DemoSidebarItem[] = [
  { key: "overview", label: "Genel Bakış", icon: LayoutDashboard },
  {
    key: "workspace", label: "İş Akışı", icon: Briefcase, highlight: true,
    children: [
      { key: "workspace-clients", label: "Müvekkillerim", icon: Users },
      { key: "cases", label: "Davalar & Dosyalar", icon: Scale },
      { key: "workspace-hearings", label: "Duruşmalar & Süreler", icon: CalendarCheck },
      { key: "workspace-services", label: "Hizmet Kataloğum", icon: Briefcase },
    ],
  },
  {
    key: "pipeline", label: "Talepler & Görüşmeler", icon: Inbox, badge: "4",
    children: [
      { key: "requests", label: "Danışmanlık Talepleri", icon: FileText },
      { key: "pipeline-offers", label: "Ön Değerlendirmelerim", icon: Send },
      { key: "pipeline-strategy", label: "Stratejik Görüşmeler", icon: Sparkles },
      { key: "pipeline-plans", label: "Plan Önerileri", icon: CreditCard },
    ],
  },
  {
    key: "schedule", label: "Randevular & Takvim", icon: Calendar,
    children: [
      { key: "appointments", label: "Görüşmelerim", icon: Video },
      { key: "schedule-calendar", label: "Takvim", icon: Calendar },
      { key: "schedule-gcal", label: "Google Takvim", icon: CalendarCheck },
      { key: "schedule-availability", label: "Müsaitlik", icon: Clock },
    ],
  },
  { key: "messages", label: "Mesajlar", icon: MessageSquare, badge: "2" },
  {
    key: "tools", label: "Hukuki Araçlar", icon: FileSignature,
    children: [
      { key: "tools-petition", label: "Dilekçe & Sözleşme", icon: FileSignature },
      { key: "tools-research", label: "Emsal Karar Arama", icon: BookOpen },
      { key: "tools-contract", label: "Sözleşme Analizi", icon: FileText },
      { key: "tools-transcript", label: "Transkript Doğrula", icon: ShieldCheck },
      { key: "tools-academic", label: "Akademik Bilgi Notu", icon: BookOpen },
      { key: "tools-mediation", label: "Arabuluculuk", icon: Scale },
    ],
  },
  {
    key: "finance", label: "Finans", icon: Wallet,
    children: [
      { key: "finance", label: "Gelir & Kazanç", icon: Wallet },
      { key: "finance-payouts", label: "Haftalık Hakediş", icon: Send },
      { key: "finance-kyc", label: "KYC / Finansal Profil", icon: ShieldCheck },
      { key: "finance-subscription", label: "Abonelik & Paketler", icon: Zap },
    ],
  },
  { key: "documents", label: "Belgeler", icon: FileText },
  { key: "profile", label: "Profil & Büro", icon: User },
  { key: "settings", label: "Hesap Ayarları", icon: Settings },
  { key: "help", label: "Yardım", icon: HelpCircle },
];

export const CLIENT_SIDEBAR: DemoSidebarItem[] = [
  { key: "overview", label: "Genel Bakış", icon: LayoutDashboard },
  {
    key: "matters", label: "Hukuki Süreçlerim", icon: Scale, highlight: true,
    children: [
      { key: "cases", label: "Aktif Davalarım", icon: Scale },
      { key: "matters-requests", label: "Talep & Ön Değerlendirmeler", icon: FileText },
      { key: "matters-strategy", label: "Stratejik Görüşmelerim", icon: Sparkles },
      { key: "new-request", label: "Yeni Talep Oluştur", icon: PlusCircle },
    ],
  },
  {
    key: "schedule", label: "Randevular & Takvim", icon: Calendar,
    children: [
      { key: "appointments", label: "Randevularım", icon: Calendar },
      { key: "schedule-calendar", label: "Takvim", icon: CalendarDays },
    ],
  },
  { key: "lawyer-search", label: "Avukat Bul", icon: Search },
  { key: "messages", label: "Mesajlar", icon: MessageSquare, badge: "1" },
  {
    key: "finance", label: "Finans", icon: Wallet,
    children: [
      { key: "finance", label: "Ödeme Geçmişim", icon: CreditCard },
      { key: "finance-plans", label: "Ödeme Planlarım", icon: Briefcase },
    ],
  },
  { key: "documents", label: "Belgelerim", icon: FileText },
  { key: "profile", label: "Profilim", icon: User },
  { key: "help", label: "Yardım", icon: HelpCircle },
];

// ─── Mock data ───────────────────────────────────────────────────────────

export const LAWYER_KPIS = [
  { label: "Aktif Dava", value: "12", trend: "+2 bu ay" },
  { label: "Bekleyen Talep", value: "4", trend: "Yanıt bekliyor" },
  { label: "Bu Ay Tahsilat", value: "₺48.500", trend: "+%18" },
];

export const LAWYER_WEEKLY_CHART = [
  { d: "Pzt", v: 4200 }, { d: "Sal", v: 6800 }, { d: "Çar", v: 5300 },
  { d: "Per", v: 9100 }, { d: "Cum", v: 12400 }, { d: "Cmt", v: 3200 }, { d: "Paz", v: 1500 },
];

export const LAWYER_RECENT_ACTIVITY = [
  { icon: "case", text: "Yeni dava açıldı: 2025-0042 Kıdem Tazminatı", time: "2 sa önce" },
  { icon: "msg", text: "Demo Müvekkil 3 yeni mesaj gönderdi", time: "4 sa önce" },
  { icon: "pay", text: "₺12.500 ödeme escrow'a alındı", time: "Dün" },
];

export const LAWYER_REQUESTS = [
  { id: "RQ-204", title: "İşe iade davası ön değerlendirme", city: "İstanbul", time: "12 dk önce" },
  { id: "RQ-203", title: "Boşanma — anlaşmalı süreç", city: "Ankara", time: "1 sa önce" },
  { id: "RQ-202", title: "Tüketici hakemi kararına itiraz", city: "İzmir", time: "3 sa önce" },
  { id: "RQ-201", title: "Kira tespit davası", city: "Bursa", time: "Dün" },
];

export const LAWYER_CASES = [
  { no: "2025-0042", title: "Kıdem Tazminatı Talebi", client: "Demo Müvekkil 1", type: "İş Hukuku", court: "İş Mah. 4", date: "08.05.26", status: "Aktif" },
  { no: "2025-0038", title: "Boşanma Davası", client: "Demo Müvekkil 2", type: "Aile", court: "Aile Mah. 2", date: "02.05.26", status: "Duruşma" },
  { no: "2025-0035", title: "Tüketici Örnek Konu", client: "Demo Kurumsal A.Ş.", type: "Tüketici", court: "Tüketici Mah.", date: "29.04.26", status: "Aktif" },
  { no: "2025-0031", title: "Kira Tespit", client: "Demo Müvekkil 4", type: "Borçlar", court: "Sulh Hukuk 1", date: "26.04.26", status: "Beklemede" },
];

export const LAWYER_APPOINTMENTS = [
  { time: "10:00", with: "Demo Müvekkil 1", topic: "Strateji görüşmesi", duration: "30 dk", today: true },
  { time: "14:30", with: "Demo Müvekkil 5", topic: "Belge inceleme", duration: "45 dk", today: true },
  { time: "Yarın 11:00", with: "Demo Müvekkil 7", topic: "Ön değerlendirme", duration: "30 dk", today: false },
];

export const LAWYER_THREADS = [
  { name: "Demo Müvekkil 1", last: "Sözleşme taslağını inceledim, küçük bir revizyon...", time: "12 dk", unread: 2 },
  { name: "Demo Müvekkil 3", last: "Duruşma için belgeleri yarın iletiyorum.", time: "2 sa", unread: 0 },
  { name: "Demo Müvekkil 5", last: "Teşekkürler, görüşmek üzere.", time: "Dün", unread: 0 },
];

export const LAWYER_DOCS = [
  { name: "2025-0042-dilekçe.pdf", size: "248 KB", date: "Bugün", type: "Dilekçe" },
  { name: "Müvekkil-vekaletname.pdf", size: "180 KB", date: "Dün", type: "Vekalet" },
  { name: "İş-sözleşmesi-taraf.pdf", size: "412 KB", date: "3 gün önce", type: "Sözleşme" },
];

export const LAWYER_PAYOUTS = [
  { ref: "PAY-2026-018", amount: "₺22.400", status: "Ödendi", date: "01.05.26" },
  { ref: "PAY-2026-017", amount: "₺14.800", status: "Beklemede", date: "Cuma planlandı" },
  { ref: "PAY-2026-016", amount: "₺11.300", status: "Ödendi", date: "24.04.26" },
];

export const LAWYER_HEARINGS = [
  { date: "08.05.26 10:30", court: "İstanbul İş Mah. 4", file: "2025-0042", subject: "Tanık dinleme" },
  { date: "12.05.26 14:00", court: "Ankara Aile Mah. 2", file: "2025-0038", subject: "Ön inceleme" },
  { date: "15.05.26 09:30", court: "İzmir Tüketici Mah.", file: "2025-0035", subject: "Karar duruşması" },
  { date: "21.05.26 11:15", court: "Bursa Sulh Hukuk 1", file: "2025-0031", subject: "İlk celse" },
];

export const LAWYER_CLIENTS_GRID = [
  { name: "Demo Müvekkil 1", since: "Mart 2025", files: 2, city: "İstanbul" },
  { name: "Demo Müvekkil 2", since: "Şubat 2025", files: 1, city: "Ankara" },
  { name: "Demo Kurumsal A.Ş.", since: "Ocak 2025", files: 4, city: "İstanbul" },
  { name: "Demo Müvekkil 4", since: "Nisan 2025", files: 1, city: "Bursa" },
  { name: "Demo Müvekkil 5", since: "Mart 2025", files: 1, city: "İzmir" },
  { name: "Demo Müvekkil 7", since: "Nisan 2025", files: 1, city: "Antalya" },
];

export const LAWYER_SERVICES = [
  { name: "İş Hukuku Strateji Görüşmesi", duration: "30 dk", range: "AAÜT min." },
  { name: "Sözleşme İncelemesi", duration: "45 dk", range: "AAÜT min." },
  { name: "Tüketici Hakemi Süreci", duration: "60 dk", range: "AAÜT min." },
];

export const LAWYER_PAYMENT_PLANS = [
  { client: "Demo Müvekkil 1", file: "2025-0042", total: "₺18.000", status: "Onaylandı", taksit: "3 taksit" },
  { client: "Demo Müvekkil 2", file: "2025-0038", total: "₺24.000", status: "Müvekkil onayı bekleniyor", taksit: "6 taksit" },
];

// ─── Client mock data ─────

export const CLIENT_KPIS = [
  { label: "Aktif Dosyam", value: "2", trend: "İlerliyor" },
  { label: "Yaklaşan Randevu", value: "1", trend: "Bugün 14:30" },
  { label: "Bekleyen Ödeme", value: "₺2.500", trend: "Cuma vadesi" },
];

export const CLIENT_CASES = [
  { no: "2025-0042", title: "Kıdem Tazminatı Talebi", lawyer: "Av. A. Demir (Demo)", progress: 65, nextStep: "Cevap dilekçesi" },
  { no: "2025-0038", title: "Kira Sözleşmesi Anlaşmazlığı", lawyer: "Av. B. Yılmaz (Demo)", progress: 30, nextStep: "Belge teslimi" },
];

export const CLIENT_LAWYERS = [
  { name: "Av. Ayşe Demir", city: "İstanbul", spec: "İş Hukuku, Sözleşmeler", bar: "İstanbul Barosu" },
  { name: "Av. Burak Yılmaz", city: "Ankara", spec: "Aile, Miras", bar: "Ankara Barosu" },
  { name: "Av. Cansu Kaya", city: "İzmir", spec: "Tüketici, Borçlar", bar: "İzmir Barosu" },
];

export const CLIENT_APPOINTMENTS = [
  { time: "Bugün 14:30", with: "Av. A. Demir (Demo)", topic: "Belge inceleme", status: "Onaylı" },
  { time: "08.05 11:00", with: "Av. B. Yılmaz (Demo)", topic: "Strateji görüşmesi", status: "Onay bekliyor" },
];

export const CLIENT_THREADS = [
  { name: "Av. A. Demir (Demo)", last: "Belgeleri inceledim, yarın detayını konuşalım.", time: "1 sa", unread: 1 },
  { name: "Av. B. Yılmaz (Demo)", last: "Sözleşme taslağı hazır.", time: "Dün", unread: 0 },
];

export const CLIENT_DOCS = [
  { name: "İş-sözleşmem.pdf", size: "412 KB", date: "Dün", type: "Sözleşme" },
  { name: "Maaş-bordrosu-2024.pdf", size: "180 KB", date: "3 gün önce", type: "Bordro" },
];

export const CLIENT_PAYMENTS = [
  { ref: "ESC-2026-042", amount: "₺7.500", status: "Escrow'da", note: "Kıdem davası — 1. taksit" },
  { ref: "ESC-2026-041", amount: "₺2.500", status: "Vade: Cuma", note: "Belge inceleme — kalan" },
  { ref: "ESC-2026-040", amount: "₺5.000", status: "Aktarıldı", note: "Strateji görüşmesi" },
];

export const CLIENT_PAYMENT_PLANS = [
  { lawyer: "Av. A. Demir (Demo)", file: "2025-0042", total: "₺18.000", paid: "₺6.000", taksit: "1/3 ödendi" },
  { lawyer: "Av. B. Yılmaz (Demo)", file: "2025-0038", total: "₺24.000", paid: "—", taksit: "Onayınız bekleniyor" },
];

export const CLIENT_STRATEGY_SESSIONS = [
  { lawyer: "Av. A. Demir (Demo)", date: "02.05.26", topic: "İlk değerlendirme", status: "Tamamlandı" },
  { lawyer: "Av. C. Kaya (Demo)", date: "09.05.26", topic: "Tüketici süreci", status: "Planlandı" },
];

// ─── Lawyer overview (gerçek panele eşit) ─────────
export const LAWYER_ACTION_ALERTS = [
  { type: "urgent", icon: "alert", title: "Bugün duruşma", value: "İş Mah. 4 · 10:30", action: "view-case" },
  { type: "warn",   icon: "clock", title: "Cevap süresi", value: "2 dosyada 3 gün kaldı", action: "view-case" },
  { type: "info",   icon: "msg",   title: "Yeni mesaj",   value: "2 müvekkil bekliyor",  action: "send-message" },
  { type: "info",   icon: "pay",   title: "Hakediş",      value: "Cuma ₺14.800 aktarılacak", action: "finance-payouts" },
];

export const LAWYER_PROFILE_CHECKS = [
  { label: "Baro kaydı doğrulandı",     done: true },
  { label: "KYC ve IBAN onaylı",        done: true },
  { label: "Hizmet kataloğu hazır",     done: true },
  { label: "Profil fotoğrafı eklendi",  done: true },
  { label: "Akademik bilgi notu",       done: false },
];

// ─── Client overview (gerçek panele eşit) ─────────
export const CLIENT_QUICK_KPIS = [
  { label: "Aktif Dava",   value: "2",       sub: "İlerliyor",       color: "primary" },
  { label: "Randevu",      value: "2",       sub: "1 bugün",         color: "bordo" },
  { label: "Okunmamış",    value: "1",       sub: "Mesaj",           color: "bordo" },
  { label: "Bakiye",       value: "₺7.500",  sub: "Escrow'da",       color: "green" },
];

export const CLIENT_ALERTS = [
  { kind: "appt", title: "Yaklaşan Randevu", value: "Bugün · 14:30",        action: "appointments" },
  { kind: "msg",  title: "Okunmamış Mesaj",  value: "1 yeni mesaj",         action: "messages" },
  { kind: "pay",  title: "Ödeme Bekleniyor", value: "₺2.500 · Cuma vade",   action: "finance" },
  { kind: "doc",  title: "Belge Bekleniyor", value: "Avukatınız belge istedi", action: "documents" },
];

export const CLIENT_TIMELINE_STEPS = [
  "Başvuru Yapıldı", "Avukat Atandı", "Dava Açıldı", "Duruşma Bekleniyor", "Karar Aşaması",
];

export const CLIENT_TRUST_CHECKS = [
  { label: "Avukatınız 24 saat içinde yanıt verdi", done: true },
  { label: "Dosyanız aktif olarak ilerliyor",        done: true },
  { label: "Belgeleriniz tamamlandı",                done: false },
  { label: "Ödeme bilgileriniz güncel",              done: true },
];
