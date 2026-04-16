

## Avukat Paneli İç Katman Modernizasyonu

Tur 1'de sidebar ve dashboard ana hatlarını sadeleştirdik. Şimdi **iç sayfaların (sub-tab'lar)** modern, akıcı, mobil uyumlu ve veritabanına sıkı bağlı çalışmasına odaklanıyoruz. Ayrıca **demo modu görünürlüğünü** her sayfada güçlendiriyoruz.

---

### A) Mevcut Durum Tespiti

**Avukat panelinde 6 ana grup × ~25 alt sayfa var:**
1. Dashboard (Overview)
2. Davalar → Davalarım, Müvekkillerim, Tüm Dosyalarım, Dava İlanları, Tekliflerim
3. Randevular → Görüşmelerim, Takvim, Müsaitlik
4. Mesajlar
5. Hukuki Araçlar → Dilekçe, Emsal, Sözleşme Analizi, Transkript, Akademik, Arabuluculuk
6. Finans → Kazanç, KYC, Abonelik, Hizmetler

**Sorunlar:**
- İç sayfaların çoğu **statik kart listesi** (animasyon, skeleton, empty-state yok).
- Demo modu sadece sidebar'da küçük switch + bir banner; iç sayfalarda **demo verisi olduğu net belli değil**.
- Mobilde tablolar yatay scroll'a düşüyor, kartlar fazla yer kaplıyor.
- Loading state'ler `animate-spin` div — modern skeleton yok.
- Boş listeler "Veri yok" şeklinde — engaging değil.
- DB sorguları bazı yerlerde `useEffect` ile manuel — realtime sync düzensiz.

---

### B) Uygulama Planı (3 Tur)

#### Tur 1 — Demo Modu Görsel Güçlendirme (Tüm Panel)

**1. Sticky Demo Banner**

`DemoNotice` mevcut ama her sayfada yok. Yeni bileşen: `DemoModeRibbon`:
- **Sayfanın üst kısmında sticky** (header'ın altında, content'in üstünde)
- Animasyonlu gradient şerit (amber → orange) + pulse efekti
- "🧪 DEMO MODU AKTİF — Görüntülenen tüm veriler sentetiktir" + sağda "Demo'yu Kapat" butonu
- Tüm dashboard sayfalarında otomatik render (Layout level)

**2. Demo Veri Kartlarına Watermark**

Demo modundayken her kart/satır:
- Sol üst köşede küçük amber `(Demo)` rozet (mevcut sistem genişletilir)
- Kart border'ı `border-amber-500/20` ile hafif tonlanır
- Hover'da "Bu demo veridir" tooltip

**3. Demo Toggle Animasyonu**

Sidebar'daki switch:
- Aktifken **glow halo** (amber pulse)
- "Demo'dan Çık" tıklandığında MFA prompt (mevcut kural)

---

#### Tur 2 — İç Sayfa Modernizasyonu (Davalar + Randevular + Müvekkiller)

**Hedef sayfalar:**
- `LawyerMyCases.tsx` (Davalarım)
- `LawyerClientsGrid.tsx` (Müvekkillerim)
- `AllCaseFilesList.tsx` (Tüm Dosyalarım)
- `LawyerAppointmentsManager.tsx` (Görüşmelerim)
- `LawyerCalendar.tsx` (Takvim)
- `LawyerAvailabilityManager.tsx` (Müsaitlik)
- `CaseListings.tsx` (Dava İlanları — avukat görünümü)
- `MyApplications.tsx` (Tekliflerim)

**Her sayfa için standart iyileştirmeler:**

**a) Modern Header**
- Sayfa başlığı + sayım rozeti (`12 aktif`)
- Sağda: filtre chip'leri (durum, tarih) + arama input
- Mobilde: filtreler bottom-sheet'e taşınır

**b) Skeleton Loading**
- `Card-skeleton.tsx` mevcut, kullan
- 3-6 skeleton kart (sayfaya göre)

**c) Empty State**
- Lucide ikon + başlık + açıklama + CTA button
- Örn: Davalar boş → "Henüz davanız yok" + "İlanlara Göz At" butonu

**d) Card Animations**
- Liste girişinde stagger animation (`framer-motion` zaten var)
- Hover: `scale-[1.01]` + shadow yükselir
- Tıklanabilir kartlar için active state

**e) Mobil Optimizasyon**
- Kart yüksekliği 30% azalt (compact mode)
- Tablo görünümü → kart görünümü `md:` altında
- Sticky filter bar üstte
- Bottom sheet for filtreler/aksiyonlar

**f) Realtime Bağlantı**
- `useCaseRealtime` hook her sayfada uygulanır
- Yeni veri geldiğinde toast + liste fade-in animasyonu

---

#### Tur 3 — Finans + Hukuki Araçlar Modernizasyonu

**Finans Sayfaları:**
- `LawyerFinancialProfile.tsx` (Kazanç)
- `LawyerFinancialProfile.tsx` (KYC sekmesi)
- `LawyerSubscriptionPanel.tsx` (Abonelik)
- `LawyerServicesManager.tsx` (Hizmetler)

**İyileştirmeler:**
- Kazanç sayfasına **animasyonlu sayaçlar** (`SlidingNumber` mevcut)
- Mini chart (son 7/30 gün gelir)
- Subscription kartlarında glow efekti (aktif plan)
- Hizmetler grid → drag-to-reorder

**Hukuki Araçlar:**
- 4 ana kart (Dilekçe, Emsal, Sözleşme Analizi, Transkript) modern hub layout
- "Diğer Araçlar" accordion (Akademik, Arabuluculuk)
- Her aracın hızlı erişim kartı (son 3 belge önizleme)

---

### C) Teknik Özet

**Yeni dosyalar:**
- `src/components/DemoModeRibbon.tsx` — sticky üst şerit
- `src/components/ui/empty-state.tsx` — standart empty state component
- `src/components/ui/page-header.tsx` — standart sayfa başlığı + filtre

**Güncellenecek dosyalar (~12-15):**
- Tur 1: `LawyerDashboard.tsx`, `ClientDashboard.tsx`, `LawyerSidebar.tsx`, `DemoNotice.tsx`
- Tur 2: 8 sayfa (yukarıda listelendi)
- Tur 3: 4 finans + 1 hukuki araçlar hub sayfası

**Veritabanı:** Yeni tablo gerekmiyor. Realtime için `useCaseRealtime` mevcut.

**Animasyon kütüphanesi:** `framer-motion` zaten yüklü, ek kurulum yok.

**Tahmin:** 3 tur, her tur 1 büyük iterasyon. Toplamda **~3 iterasyon**.

---

### D) Önerilen Başlangıç

**Tur 1 (Demo görünürlük) ile başlamayı öneriyorum** çünkü:
- En hızlı görsel etki
- Tüm sayfalara aynı anda yansır (Layout level)
- Sonraki turlarda iç sayfaları modernize ederken demo etiketleri zaten yerinde olur

Tur 1 onaylandıktan sonra Tur 2 (Davalar + Randevular) ve Tur 3 (Finans + Araçlar) sırayla gelir.

Eğer farklı bir öncelik istersen (örn. önce Davalar sayfaları, sonra demo) söyle.

