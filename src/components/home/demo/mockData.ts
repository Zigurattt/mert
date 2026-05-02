import { ReactNode } from "react";
import {
  LayoutDashboard, Inbox, Briefcase, CalendarDays, MessageSquare,
  Wallet, FileText, User, Search, PlusCircle, Scale, BookOpen,
  type LucideIcon,
} from "lucide-react";

export interface SidebarItem {
  key: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
}

export const LAWYER_SIDEBAR: SidebarItem[] = [
  { key: "overview", label: "Genel Bakış", icon: LayoutDashboard },
  { key: "requests", label: "Gelen Talepler", icon: Inbox, badge: "4" },
  { key: "cases", label: "Davalarım", icon: Briefcase },
  { key: "appointments", label: "Randevular", icon: CalendarDays },
  { key: "messages", label: "Mesajlar", icon: MessageSquare, badge: "2" },
  { key: "documents", label: "Belgeler", icon: FileText },
  { key: "finance", label: "Finans", icon: Wallet },
  { key: "profile", label: "Rehber Profilim", icon: User },
];

export const CLIENT_SIDEBAR: SidebarItem[] = [
  { key: "overview", label: "Genel Bakış", icon: LayoutDashboard },
  { key: "cases", label: "Hukuki Süreçlerim", icon: Scale },
  { key: "new-request", label: "Yeni Talep Oluştur", icon: PlusCircle },
  { key: "lawyer-search", label: "Avukat Bul", icon: Search },
  { key: "appointments", label: "Randevularım", icon: CalendarDays },
  { key: "messages", label: "Mesajlar", icon: MessageSquare, badge: "1" },
  { key: "documents", label: "Belgelerim", icon: FileText },
  { key: "finance", label: "Ödemelerim", icon: Wallet },
  { key: "profile", label: "Profilim", icon: User },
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
