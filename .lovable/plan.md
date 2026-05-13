# Revizyon Planı — 4 Modül

## 1) Global Açık/Koyu Mod Toggle
**Durum:** `index.css` şu an tek bir aydınlık (Aksan editorial) tema; `.dark` da aynı değerlere yönlendirilmiş. Gerçek bir tema değişimi yok.

**Yapılacak:**
- `src/index.css` içinde `.dark` bloğunu gerçek koyu temayla doldur: `--background 0 0% 7%`, `--foreground 0 0% 95%`, `--card 0 0% 9%`, `--border 0 0% 18%`, `--muted 0 0% 14%`, `--popover 0 0% 9%`, `--primary 0 0% 95% / --primary-foreground 0 0% 10%`, sidebar tokenları + bordo `354 70% 55%`. (Memory'deki Cal.com dark spec ile uyumlu.)
- Yeni `src/contexts/ThemeContext.tsx`: `theme: "light"|"dark"`, `localStorage("lp-theme")`, `system` fallback, `<html>` üzerinde `.dark` toggle.
- `src/main.tsx` veya `App.tsx` üst seviyede `<ThemeProvider>` ile sar.
- `src/components/ui/legal-navbar.tsx` — kullanıcı avatar dropdown'una "Tema: Açık/Koyu" switch satırı ekle (Sun/Moon ikonu); avatar yoksa public navbar'a da küçük bir toggle butonu.
- `MeshGradientBackground` bileşenini koyu temada saydamlığı azaltacak şekilde `useTheme()` ile koşullu (yoksa sadece bg fallback).

## 2) "Ön Değerlendirmelerim" → "Hukuki Danışmanlık Talepleri" (birleşik)
**Durum:** `MyApplications.tsx` (ön değerlendirme listesi) ve `ClientStrategySessions.tsx` ayrı sayfalar. Sidebar'da iki kayıt var.

**Yapılacak:**
- Yeni `src/pages/ClientLegalRequests.tsx` — tek sayfa, üst başlık "Hukuki Danışmanlık Talepleri", kısa TBB-uyumlu açıklama (ilan/başvuru kelimesi yok).
- Sayfa, mevcut `CaseApplications` (ön değerlendirmeler) + stratejik görüşme listesini **tek liste** halinde birleştirir: her satır `kind: "evaluation" | "strategy"` etiketli rozetle gösterilir; üst kısımda hızlı filtre chip'i ("Tümü / Ön değerlendirme / Stratejik görüşme").
- `ClientSidebar.tsx` — "Ön Değerlendirmelerim" + "Stratejik Görüşmelerim" iki kaydını tek "Hukuki Danışmanlık Talepleri" altında birleştir; eski path'ler (`/on-degerlendirmelerim`, `/stratejik-gorusmelerim`) yeni sayfaya redirect.
- `App.tsx` route eklenir, eski iki route Navigate ile yönlendirilir (geri uyumluluk).
- Tüm UI metinlerinde "ön değerlendirme" → "hukuki danışmanlık talebi"; avukat tarafında benzer dil revize edilir (ilgili 5–6 dosya: `LawyerIncomingRequests`, `CaseApplications`, `MyApplications`, sidebar, dashboard widget).

## 3) Müvekkillerim — Müvekkil Kartı İçi 2 Tab/Selector Birleşimi
**Durum:** `ClientFullDetailView.tsx` üstte 6'lı `TabsList` (overview/cases/payments/messages/documents/notes) + ayrıca dava seçici/state filtresi var → görsel kalabalık.

**Yapılacak:**
- Üst tab sayısını **3'e indir**: `Genel Bakış`, `Davalar & Belgeler` (cases+documents+notes birleşik akordeon), `İletişim & Ödeme` (messages+payments).
- "Plan önerisi" widget'ını da bu sekmede **Müvekkil 360 üst kısmına** kart olarak çıkar (eski yerinden taşı). Hangi davaya ait olduğu rozetle gösterilir.
- Kart içindeki ikinci dropdown/selector kaldırılır; aktif dava bağlamı sol listeden veya breadcrumb'dan gelir.

## 4) Belge Sihirbazı — "Şablonla Yine Üret" + Sistem İyileştirme
**Durum:** `DocumentWizard.tsx` sonuç ekranında sadece "indir/kaydet" var; tek belge bir şablona kilitli.

**Yapılacak:**
- Sonuç adımına `RegenerateBar` bileşeni ekle:
  - Solda mevcut şablon adı, sağda **"Başka şablonla üret"** butonu → `TemplatePickerDialog` açılır (aynı uzmanlık alanından şablon listesi öncelikli).
  - Şablon seçildiğinde: `fieldValues`, `selectedPrecedents` (Context Hub seçimleri), `caseFileId`, `clientId` korunur; sadece `template` değişir → `generate-case-document` edge function tekrar çağrılır.
  - Yanında "Aynı şablonla yenile" (regenerate, aynı parametreler, AI'ye yeni varyasyon) butonu.
- Üretilen yeni belge mevcut belgeyi **değiştirmek yerine** sağ panelde versiyon olarak biriktirilir (DocumentHistoryList içine ekle); kullanıcı versiyonlar arası geçiş yapar. Token korunması için `selectedPrecedents` aynen iletilir, yeni AI çağrısı tek seferdir.
- AiGenerationProgress'e küçük durum metni ("Bağlam korundu — şablon değişti").

## Teknik Detaylar
- ThemeProvider: `useEffect` ile system color-scheme dinler, `prefers-color-scheme: dark` fallback.
- Talepler birleştirme tek sorgu hook'u: `useLegalRequests()` (ön değerlendirme + stratejik queries paralel `Promise.all`, normalize edilir).
- ClientFullDetailView refactor sadece JSX katmanı; veri kancaları aynı kalır.
- DocumentWizard regenerate akışı: mevcut `generateDocument()` fonksiyonu parametrize, yeni `templateOverride` argümanı.

## Dosyalar
**Yeni:** `src/contexts/ThemeContext.tsx`, `src/components/ui/theme-toggle.tsx`, `src/pages/ClientLegalRequests.tsx`, `src/hooks/useLegalRequests.ts`, `src/components/legal-tools/RegenerateBar.tsx`, `src/components/legal-tools/TemplatePickerDialog.tsx`.

**Düzenlenecek:** `src/index.css`, `src/App.tsx`, `src/main.tsx`, `src/components/ui/legal-navbar.tsx`, `src/components/ClientSidebar.tsx`, `src/components/lawyer-clients/ClientFullDetailView.tsx`, `src/components/legal-tools/DocumentWizard.tsx`, `src/components/legal-tools/DocumentHistoryList.tsx`, dil değişiklikleri için 4–5 yardımcı dosya.

## Kapsam Dışı
- Yeni DB tablosu yok; mevcut `case_applications` + strateji sorguları yeniden kullanılır.
- Avukat panelindeki "gelen talepler" sayfası TBB dili açısından küçük metin revizyonu alır, akış değişmez.
