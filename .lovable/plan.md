## Ana Sayfa İnteraktif Demo Paneli

Ana sayfadaki mock/önizleme alanını, ekran görüntüsündeki "canlı önizleme" mantığında çalışan **interaktif demo cihazına** çeviriyorum: üstte **Avukat / Müvekkil** sekmesi, içeride o role özel sidebar + panel, sidebar tıklanınca ilgili "demo sayfa" yükleniyor bu bildigimiz sistem panelini demo verilerle dolu halini aktraricam , side bar haric herhangi bir butona tıklayınca ne işe yaradığını anlatan açıklama pop‑up'ı çıkıyor (gerçek navigasyon yok — yalnızca tanıtım).

### Yerleşim

`Home.tsx` içinde mevcut `<CinematicPlatformHero />` bloğunun yerine yeni bir `<InteractiveDemoShowcase />` bileşeni geliyor (`PlatformShowcase` ve diğer bölümler aynı kalıyor). Cinematic hero kaldırılmıyor, alt bir bölüm olarak korunabilir veya tamamen kaldırılabilir — varsayılan olarak **kaldırıyorum** çünkü aynı amaca hizmet ediyor ve sayfa şişiyor.

### Yapı

```text
┌──────────────────────────────────────────────────────────────┐
│  [ Avukat Paneli ]  [ Müvekkil Paneli ]   ← sekme toggle    │
├──────────────────────────────────────────────────────────────┤
│ ╔══════════════ Browser Frame (mac dots) ═══════════════╗   │
│ ║ ┌─ Sidebar ─┐  ┌──────── Demo Panel ─────────────┐    ║   │
│ ║ │ • Genel   │  │  Başlık + Demo veriler          │    ║   │
│ ║ │ • Davalar │  │  Kartlar / tablo / grafik       │    ║   │
│ ║ │ • Mesajlar│  │  Butonlar (tıklanınca pop-up)   │    ║   │
│ ║ │ • ...     │  │                                 │    ║   │
│ ║ └───────────┘  └──────────────────────────────────┘    ║   │
│ ╚════════════════════════════════════════════════════════╝   │
│        "Bu bir demo önizlemedir — Hesap aç →"               │
└──────────────────────────────────────────────────────────────┘
```

### Davranış

1. **Sekme**: Avukat ↔ Müvekkil. Geçişte sidebar item listesi ve demo panel içerikleri rol uyumlu olarak değişir.
2. **Sidebar tıklama**: Gerçek route'a gitmez; demo paneli o sayfanın **mock görselini** gösterecek şekilde değişir (ör. "Davalarım", "Mesajlar", "Randevular", "Finans", "Belgeler", "Profil"). Aktif item vurgulanır.
3. **Eylem butonları** (örn. "+ Yeni Dava", "Mesaj Yaz", "Randevu Oluştur", "Belgeyi İndir"): Tıklanınca **Dialog/Popover açılır**. İçerik: ikon + kısa başlık + 2-3 cümle açıklama + tek bir CTA "Hesap aç ve dene" → `/auth`.
4. **Mobil**: Sidebar üstte yatay scroll'lu chip listesine dönüşür, panel altta kalır.
5. Tüm veriler statik **mock**; isimler "Demo Müvekkil 1", dosya no "2025-0002" gibi açıkça demo etiketli. Uyarı: küçük amber rozet "DEMO" panelin sağ üstünde.

### Avukat panelinde demo sayfaları

- **Genel Bakış**: 3 KPI kartı (Aktif Dava 12 / Bekleyen Talep 4 / Bu Ay Tahsilat ₺48.500), küçük çubuk grafik, son 3 etkinlik.
- **Gelen Talepler**: 3 satırlık liste (anonimleştirilmiş başlık + şehir + "Kabul Et / Reddet" butonları → pop-up).
- **Davalarım**: Ekteki ekran görüntüsüne benzer tablo (Dosya No, Başlık, Müvekkil, Tür, Mahkeme, Tarih, Durum).
- **Randevular**: Bugün/Bu hafta time-slot kartları.
- **Mesajlar**: 3 konuşma listesi + sağda örnek thread (kilitli görünüm).
- **Finans**: Haftalık ödeme grafiği + "Sonraki ödeme: Cuma" satırı.
- **Profil/Rehber**: Avukat kartı önizlemesi (TBB uyumlu — fiyat/yıldız yok).

### Müvekkil panelinde demo sayfaları

- **Genel Bakış**: Aktif dava sayısı, yaklaşan randevu, son mesaj kartları.
- **Hukuki Süreçlerim**: Aktif dava listesi + ilerleme barı.
- **Avukat Bul**: Alfabetik mock avukat dizini (3 kart).
- **Talep Oluştur**: Form önizlemesi (alanlar disabled, "Gönder" butonu pop-up açıyor).
- **Mesajlar / Randevular / Finans / Profil**: Avukat tarafıyla simetrik, müvekkil bakışıyla.

### Pop‑up içerik standardı

Her eylem için kısa şablon:

> **[İkon] Yeni Dava Oluştur**
> Bu butona tıkladığınızda, dava türü ve tarafları seçerek dijital dava klasörü açabilirsiniz. AI yardımıyla başlık ve özet otomatik üretilir, KVKK uyumlu olarak şifrelenir.
> [Hesap aç ve dene →]

### Teknik Detaylar

**Yeni dosyalar**

- `src/components/home/InteractiveDemoShowcase.tsx` — ana kapsayıcı, sekme yönetimi, browser-frame.
- `src/components/home/demo/DemoSidebar.tsx` — rol bazlı sidebar (lawyer/client item listesi prop).
- `src/components/home/demo/DemoPanelRouter.tsx` — `activeKey`'e göre alt panel render eder.
- `src/components/home/demo/panels/` altında küçük statik panel bileşenleri:
  - `LawyerOverviewPanel.tsx`, `LawyerCasesPanel.tsx`, `LawyerRequestsPanel.tsx`, `LawyerAppointmentsPanel.tsx`, `LawyerMessagesPanel.tsx`, `LawyerFinancePanel.tsx`, `LawyerProfilePanel.tsx`
  - `ClientOverviewPanel.tsx`, `ClientCasesPanel.tsx`, `ClientLawyerSearchPanel.tsx`, `ClientNewRequestPanel.tsx`, `ClientMessagesPanel.tsx`, `ClientAppointmentsPanel.tsx`, `ClientFinancePanel.tsx`, `ClientProfilePanel.tsx`
- `src/components/home/demo/DemoActionDialog.tsx` — tek bir merkezi `Dialog`; `{ icon, title, description, cta }` alır.
- `src/components/home/demo/demoActions.ts` — `actionId → { icon, title, description }` haritası, tek noktadan içerik yönetimi.
- `src/components/home/demo/mockData.ts` — tüm statik liste/satır/grafik verileri.

**Düzenlenecek dosyalar**

- `src/pages/Home.tsx` — `<CinematicPlatformHero />` kaldırılır, yerine `<InteractiveDemoShowcase />` eklenir; `import` temizliği.

**Bağımlılıklar**: Mevcut `shadcn/ui` (`Dialog`, `Tabs`, `Card`, `Button`, `ScrollArea`, `Badge`), `lucide-react`, `recharts` (zaten yüklü). Yeni paket gerekmez.

**Erişilebilirlik / Performans**:

- Sekme `Tabs` (Radix) kullanır → klavye navigasyonu hazır.
- Panel geçişlerinde `framer-motion` `AnimatePresence` ile 150ms fade (mide bulandırıcı sallanma yok — yalnızca `opacity`).
- Tüm grafikler `recharts` ile, animasyon `isAnimationActive={false}` (hafiflik için).
- Reduced-motion uyarısına saygı.

**Memory/uyum**: TBB reklam yasağı uyumu — avukat panellerinde fiyat/yıldız/yorum gösterilmez, "Avukat Bul" yalnızca alfabetik dizin gösterir, demo etiketleri amber `(Demo)` olarak işaretlenir (proje hafıza kuralı).

### Kapsam dışı

- Gerçek auth/route entegrasyonu (her şey sadece demo, tek route /auth'a CTA).
- Drag-drop / edit mode (gerçek dashboard'daki widget sistemi burada yok).
- Dil desteği — şimdilik Türkçe; daha sonra `LanguageContext`'e taşınabilir.