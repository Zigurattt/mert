import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Calendar, CalendarCheck, Clock, FileSignature, BookOpen, FileText,
  ShieldCheck, Scale, Send, CreditCard, Lock, Sparkles, Settings as SettingsIcon,
  HelpCircle, Search, Bell, Mail, User, ChevronRight, Eye, Edit3,
  Zap, Smartphone, Globe, Info,
} from "lucide-react";
import { DEMO_ACTIONS } from "./demoActions";

function Header({ k, fire }: { k: string; fire: (id: string) => void }) {
  const meta = DEMO_ACTIONS[k];
  return (
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4 sm:mb-5">
      <div>
        <h3 className="text-lg sm:text-xl font-semibold">{meta?.title ?? k}</h3>
        {meta?.description && (
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 line-clamp-2 max-w-2xl">
            {meta.description}
          </p>
        )}
      </div>
      <Button size="sm" className="gap-1.5 shrink-0" onClick={() => fire(k)}>
        <Info className="h-3.5 w-3.5" /> Bu sayfa ne yapar?
      </Button>
    </div>
  );
}

// ─── Schedule ──────────────────────────────────────────────────────────

export function ScheduleCalendarPanel({ fire }: { fire: (id: string) => void }) {
  const days = Array.from({ length: 35 }, (_, i) => i - 2); // demo grid
  const events: Record<number, { time: string; label: string }[]> = {
    8: [{ time: "10:30", label: "Duruşma · İş Mah. 4" }],
    12: [{ time: "14:00", label: "Strateji görüşmesi" }],
    15: [{ time: "09:30", label: "Karar duruşması" }],
    21: [{ time: "11:15", label: "İlk celse" }],
  };
  return (
    <div>
      <Header k="schedule-calendar" fire={fire} />
      <Card className="p-3 sm:p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium">Mayıs 2026</p>
          <div className="flex gap-1">
            <Button size="sm" variant="outline" className="h-7 px-2 text-xs">Hafta</Button>
            <Button size="sm" className="h-7 px-2 text-xs">Ay</Button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1 text-[10px] text-muted-foreground mb-1">
          {["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"].map((d) => <div key={d} className="text-center py-1">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days.map((d, i) => {
            const valid = d > 0 && d <= 31;
            const ev = events[d];
            return (
              <button key={i} onClick={() => fire("schedule-appointment")}
                className={`min-h-[52px] rounded-md border p-1 text-left transition ${
                  valid ? "border-border hover:border-primary/40 bg-card" : "border-transparent bg-muted/20"
                }`}>
                {valid && <p className="text-[10px] font-medium">{d}</p>}
                {ev && (
                  <div className="mt-0.5 space-y-0.5">
                    {ev.map((e, j) => (
                      <div key={j} className="text-[8px] bg-primary/10 text-primary rounded px-1 py-0.5 truncate">
                        {e.time} {e.label}
                      </div>
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

export function ScheduleGCalPanel({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <Header k="schedule-gcal" fire={fire} />
      <Card className="p-5">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <CalendarCheck className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold">Google Takvim Bağlı</p>
            <p className="text-xs text-muted-foreground mt-0.5">av.demo@gmail.com · Son senkron 2 dk önce</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">
              {[
                { l: "Çift Yönlü Senkron", v: "Aktif" },
                { l: "Çakışma Engeli", v: "Açık" },
                { l: "Otomatik Hatırlatma", v: "30 dk önce" },
              ].map((it) => (
                <div key={it.l} className="rounded-lg bg-muted/40 p-2.5">
                  <p className="text-[10px] text-muted-foreground">{it.l}</p>
                  <p className="text-xs font-medium">{it.v}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <Button size="sm" variant="outline" onClick={() => fire("schedule-gcal")}>Yeniden Bağla</Button>
              <Button size="sm" onClick={() => fire("schedule-calendar")}>Takvimi Aç</Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

export function ScheduleAvailabilityPanel({ fire }: { fire: (id: string) => void }) {
  const days = ["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"];
  const slots = ["09:00","10:00","11:00","13:00","14:00","15:00","16:00","17:00"];
  return (
    <div>
      <Header k="schedule-availability" fire={fire} />
      <Card className="p-3 sm:p-4">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-muted-foreground">
                <th className="text-left p-1.5">Saat</th>
                {days.map((d) => <th key={d} className="p-1.5 text-center">{d}</th>)}
              </tr>
            </thead>
            <tbody>
              {slots.map((s) => (
                <tr key={s} className="border-t border-border">
                  <td className="p-1.5 font-medium">{s}</td>
                  {days.map((d, i) => {
                    const off = (d === "Cmt" || d === "Paz") || (s === "13:00");
                    return (
                      <td key={d + i} className="p-1">
                        <button onClick={() => fire("schedule-availability")}
                          className={`w-full h-6 rounded ${off ? "bg-muted/40" : "bg-primary/15 hover:bg-primary/25"}`} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ─── Tools ─────────────────────────────────────────────────────────────

const TOOL_TEMPLATES: Record<string, { templates: string[]; cta: string }> = {
  "tools-petition":  { cta: "Yeni Dilekçe", templates: ["İş Mahkemesi · Kıdem", "Tüketici Hakem Heyeti", "Boşanma — Anlaşmalı", "Kira Tespit Davası", "İhtarname", "İcra Takibi", "İtiraz Dilekçesi"] },
  "tools-research":  { cta: "Karar Ara", templates: ["Yargıtay 9. HD 2024/1234", "Danıştay 5. D 2023/8821", "AYM 2022/45 Bireysel", "BAM İstanbul 12. HD 2024", "Yargıtay HGK 2023/771"] },
  "tools-contract":  { cta: "Sözleşme Yükle", templates: ["Hizmet Sözleşmesi (Risk: Düşük)", "Kira Sözleşmesi (Risk: Orta)", "NDA / Gizlilik (Risk: Düşük)", "İş Sözleşmesi (Risk: Yüksek)"] },
  "tools-transcript":{ cta: "Kod ile Doğrula", templates: ["VRF-2A8F1C — 02.05.26 14:30", "VRF-9D3B07 — 28.04.26 11:00", "VRF-114E5A — 21.04.26 16:45"] },
  "tools-academic":  { cta: "Yeni Bilgi Notu", templates: ["İşçilik Alacaklarında Zamanaşımı", "Tüketici Süreçlerinde İspat Yükü", "Mirasta Saklı Pay Hesabı"] },
  "tools-mediation": { cta: "Yeni Tutanak", templates: ["İş Uyuşmazlığı — 1. Oturum", "Ticari — Anlaşma Tutanağı", "Aile — Görüşme Notu"] },
};

export function ToolPanel({ k, fire }: { k: string; fire: (id: string) => void }) {
  const cfg = TOOL_TEMPLATES[k] ?? { cta: "Aç", templates: [] };
  const Icon = k === "tools-petition" ? FileSignature
    : k === "tools-research" ? BookOpen
    : k === "tools-contract" ? FileText
    : k === "tools-transcript" ? ShieldCheck
    : k === "tools-academic" ? BookOpen
    : Scale;
  return (
    <div>
      <Header k={k} fire={fire} />
      {k === "tools-research" && (
        <div className="mb-3 flex gap-2">
          <Input placeholder="Yargıtay/Danıştay kararlarında semantik arama…" className="h-9 text-sm" readOnly onClick={() => fire(k)} />
          <Button size="sm" className="h-9 gap-1.5" onClick={() => fire(k)}><Search className="h-3.5 w-3.5" /> Ara</Button>
        </div>
      )}
      {k === "tools-transcript" && (
        <div className="mb-3 flex gap-2">
          <Input placeholder="VRF-XXXX-XXXX kodunu girin…" className="h-9 text-sm font-mono" readOnly onClick={() => fire(k)} />
          <Button size="sm" className="h-9 gap-1.5" onClick={() => fire(k)}><ShieldCheck className="h-3.5 w-3.5" /> Doğrula</Button>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {cfg.templates.map((t) => (
          <Card key={t} className="p-3 cursor-pointer hover:border-primary/30 transition" onClick={() => fire(k)}>
            <div className="flex items-center gap-2 mb-1.5">
              <Icon className="h-4 w-4 text-primary" />
              <Badge variant="outline" className="text-[10px]">Şablon</Badge>
            </div>
            <p className="text-sm font-medium leading-tight">{t}</p>
            <Button size="sm" variant="ghost" className="mt-2 h-7 px-2 text-[11px] gap-1" onClick={(e) => { e.stopPropagation(); fire(k); }}>
              <Edit3 className="h-3 w-3" /> {cfg.cta}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── Finance ───────────────────────────────────────────────────────────

export function FinancePayoutsPanel({ fire }: { fire: (id: string) => void }) {
  const rows = [
    { ref: "PAY-2026-018", week: "27 Nis – 03 May", gross: "₺22.400", net: "₺21.000", status: "Aktarıldı" },
    { ref: "PAY-2026-017", week: "20 Nis – 26 Nis", gross: "₺14.800", net: "₺13.890", status: "EFT bekliyor" },
    { ref: "PAY-2026-016", week: "13 Nis – 19 Nis", gross: "₺11.300", net: "₺10.605", status: "Aktarıldı" },
  ];
  return (
    <div>
      <Header k="finance-payouts" fire={fire} />
      <Card className="overflow-hidden">
        <table className="w-full text-xs">
          <thead className="bg-muted/40 text-[10px] uppercase text-muted-foreground">
            <tr>
              <th className="text-left px-3 py-2">Ref</th>
              <th className="text-left px-3 py-2">Hafta</th>
              <th className="text-left px-3 py-2">Brüt</th>
              <th className="text-left px-3 py-2">Net</th>
              <th className="text-left px-3 py-2">Durum</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.ref} className="border-t border-border hover:bg-muted/30 cursor-pointer" onClick={() => fire("finance-payouts")}>
                <td className="px-3 py-2.5 font-mono text-[11px]">{r.ref}</td>
                <td className="px-3 py-2.5">{r.week}</td>
                <td className="px-3 py-2.5">{r.gross}</td>
                <td className="px-3 py-2.5 font-semibold">{r.net}</td>
                <td className="px-3 py-2.5"><Badge variant={r.status === "Aktarıldı" ? "default" : "secondary"} className="text-[10px]">{r.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

export function FinanceKycPanel({ fire }: { fire: (id: string) => void }) {
  const items = [
    { l: "Kimlik Doğrulama", v: "Onaylı", ok: true },
    { l: "Baro Kaydı",        v: "Onaylı", ok: true },
    { l: "IBAN (AES-256)",    v: "TR** **** **** **** **** 8842", ok: true },
    { l: "Vergi Numarası",    v: "Şifreli · Onaylı", ok: true },
    { l: "Adres Beyanı",      v: "Eksik", ok: false },
  ];
  return (
    <div>
      <Header k="finance-kyc" fire={fire} />
      <Card className="p-4">
        <ul className="divide-y divide-border">
          {items.map((it) => (
            <li key={it.l} className="flex items-center justify-between py-2.5">
              <div className="flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-sm">{it.l}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground font-mono">{it.v}</span>
                <Badge variant={it.ok ? "default" : "secondary"} className="text-[10px]">{it.ok ? "Onaylı" : "Eksik"}</Badge>
              </div>
            </li>
          ))}
        </ul>
        <Button size="sm" className="mt-3 gap-1.5" onClick={() => fire("finance-kyc")}>
          <Edit3 className="h-3.5 w-3.5" /> Bilgileri Güncelle
        </Button>
      </Card>
    </div>
  );
}

export function FinanceSubscriptionPanel({ fire }: { fire: (id: string) => void }) {
  const plans = [
    { name: "Başlangıç",   price: "₺0",     period: "Ücretsiz",  features: ["3 dosya", "Temel mesajlaşma", "AAÜT hesaplayıcı"], current: false },
    { name: "Profesyonel", price: "₺499",   period: "ay",        features: ["Sınırsız dosya", "AI dilekçe", "Emsal arama", "Google Takvim"], current: true },
    { name: "Büro",        price: "₺1.499", period: "ay",        features: ["Çoklu kullanıcı", "Sözleşme analizi", "Öncelikli destek"], current: false },
  ];
  return (
    <div>
      <Header k="finance-subscription" fire={fire} />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {plans.map((p) => (
          <Card key={p.name} className={`p-4 ${p.current ? "border-primary ring-1 ring-primary/40" : ""}`}>
            <div className="flex items-center justify-between mb-1">
              <p className="text-sm font-semibold">{p.name}</p>
              {p.current && <Badge className="text-[10px]">Aktif</Badge>}
            </div>
            <p className="text-2xl font-bold">{p.price}<span className="text-xs text-muted-foreground font-normal"> / {p.period}</span></p>
            <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
              {p.features.map((f) => <li key={f} className="flex items-start gap-1.5"><span className="text-primary">✓</span>{f}</li>)}
            </ul>
            <Button size="sm" className="w-full mt-3" variant={p.current ? "outline" : "default"} onClick={() => fire("finance-subscription")}>
              {p.current ? "Yönet" : "Seç"}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── Settings & Help ───────────────────────────────────────────────────

export function SettingsPanel({ fire }: { fire: (id: string) => void }) {
  const groups = [
    { icon: User,        title: "Hesap",          rows: ["Ad / Soyad", "E-posta", "Telefon"] },
    { icon: Lock,        title: "Güvenlik",       rows: ["Şifre Değiştir", "İki Faktörlü Doğrulama (MFA)", "Aktif Oturumlar"] },
    { icon: Bell,        title: "Bildirimler",    rows: ["E-posta", "Push", "SMS"] },
    { icon: ShieldCheck, title: "Gizlilik (KVKK)", rows: ["Veri İndirme", "Hesap Silme Talebi", "Çerez Tercihleri"] },
  ];
  return (
    <div>
      <Header k="settings" fire={fire} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {groups.map((g) => (
          <Card key={g.title} className="p-3.5">
            <div className="flex items-center gap-2 mb-2">
              <g.icon className="h-4 w-4 text-primary" />
              <p className="text-sm font-medium">{g.title}</p>
            </div>
            <ul>
              {g.rows.map((r) => (
                <li key={r}>
                  <button onClick={() => fire("settings")}
                    className="flex items-center justify-between w-full py-2 text-xs hover:bg-muted/40 rounded-md px-2 -mx-2">
                    <span>{r}</span>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function HelpPanel({ fire }: { fire: (id: string) => void }) {
  const faqs = [
    "Escrow nasıl çalışır, param ne zaman avukata aktarılır?",
    "Strateji görüşmesinden vazgeçersem ücret iade edilir mi?",
    "Belgelerim nasıl şifrelenir, KVKK kapsamında nasıl korunur?",
    "Avukatım yanıt vermezse ne yapmalıyım?",
    "Faturamı nasıl indiririm?",
  ];
  return (
    <div>
      <Header k="help" fire={fire} />
      <div className="mb-3 flex gap-2">
        <Input placeholder="Yardım merkezinde arayın…" className="h-9 text-sm" readOnly onClick={() => fire("help")} />
        <Button size="sm" className="h-9 gap-1.5" onClick={() => fire("help")}><Search className="h-3.5 w-3.5" />Ara</Button>
      </div>
      <Card className="p-2">
        {faqs.map((q) => (
          <button key={q} onClick={() => fire("help")}
            className="flex items-center justify-between w-full p-2.5 text-left hover:bg-muted/40 rounded-md">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-primary" />
              <span className="text-sm">{q}</span>
            </div>
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        ))}
      </Card>
      <div className="mt-3 flex gap-2 flex-wrap">
        <Button size="sm" variant="outline" className="gap-1.5" onClick={() => fire("help")}><Mail className="h-3.5 w-3.5" />E-posta Destek</Button>
        <Button size="sm" variant="outline" className="gap-1.5" onClick={() => fire("help")}><Smartphone className="h-3.5 w-3.5" />Canlı Sohbet</Button>
      </div>
    </div>
  );
}
