# Modern, Düzenlenebilir Dashboard Widget Sistemi

Hem avukat hem müvekkil panelinin **ilk giriş (overview)** ekranını iOS ana ekranı tarzında **drag & drop ile yeniden düzenlenebilir, boyutlandırılabilir, kaldırılabilir widget grid'e** dönüştürüyoruz. Tek "Düzenle" butonu ile tüm widget'lar wiggle animasyonuna girer; kullanıcı yerlerini değiştirir, boyutlarını seçer (S/M/L), gizler — tüm değişiklikler kişiye özel kaydedilir. Mobilde tek kolon, dokunarak basılı tutma ile aynı düzenleme moduna geçilir.

## Görsel & Etkileşim

- **Normal mod:** Şık glass/gradient kartlar, framer-motion ile fade-in + stagger, hover'da hafif lift, sayılarda count-up animasyonu, mini sparkline grafikler (recharts) gelir/randevu trendleri için.
- **Düzenleme modu:** Apple tarzı sürekli "wiggle" (±1° rotate, 0.4s loop), her kartın sol-üstünde **−** (kaldır) ve sağ-altında **boyut seçici** (S=1col, M=2col, L=tam genişlik) ikonları, kartlar drag handle'sız tüm gövdeden sürüklenir.
- **Üst aksiyon barı:** Sağda "Düzenle" → tıklayınca "Bitti" + "Sıfırla" + "Widget Ekle" butonları belirir (slide+fade).
- **Widget Ekle paneli:** Bottom-sheet (mobil) / dropdown (desktop) — gizlenmiş widget'lar listelenir, tıkla/sürükle ile grid'e eklenir.
- **Mobil:** Tek kolon, basılı tutma (long-press 500ms) ile düzenleme modu, haptic feedback (`navigator.vibrate(15)`), yumuşak swap animasyonu.

## Widget Kataloğu

**Avukat (8 widget):** Bugün Yapılacaklar · KPI Kartları (split) · Yaklaşan Randevular · Son Mesajlar · Aktif Davalar · Finans Özeti + Mini Grafik · Profil Güç Skoru · Hızlı Aksiyon Çubuğu (yeni)

**Müvekkil (7 widget):** Aktif Davam (progress) · Yaklaşan Randevu · Bakiye/Ödeme · Son Mesajlar · Avukat Bul (CTA) · Belge Durumu · Hızlı Aksiyonlar

Her widget bağımsız bir bileşen, `id`, `defaultSize`, `minSize`, `maxSize`, `category` metadata'sı ile.

## Teknik Plan

### Bağımlılık
- `@dnd-kit/core` + `@dnd-kit/sortable` + `@dnd-kit/modifiers` (touch & klavye destekli, Apple tarzı için ideal)
- `recharts` (zaten varsa kullan, yoksa ekle) — mini sparkline'lar için

### Yeni Dosyalar
```
src/components/dashboard/
  DashboardGrid.tsx              # ana orchestrator: edit mode, dnd context, layout state
  DashboardWidget.tsx            # tek widget wrapper: wiggle, resize, remove
  WidgetPicker.tsx               # gizli widget'ları geri ekleme paneli
  EditModeToolbar.tsx            # Düzenle/Bitti/Sıfırla/Ekle barı
  widgets/
    lawyer/TodayTasksWidget.tsx
    lawyer/KpiWidget.tsx
    lawyer/UpcomingWidget.tsx
    lawyer/MessagesWidget.tsx
    lawyer/CasesWidget.tsx
    lawyer/FinanceWidget.tsx     # + mini sparkline
    lawyer/ProfileScoreWidget.tsx
    lawyer/QuickActionsWidget.tsx
    client/ActiveCaseWidget.tsx
    client/AppointmentWidget.tsx
    client/BalanceWidget.tsx
    client/MessagesWidget.tsx
    client/FindLawyerWidget.tsx
    client/DocumentsWidget.tsx
    client/QuickActionsWidget.tsx
src/hooks/useDashboardLayout.ts  # layout persist (localStorage + opsiyonel Supabase senk)
src/hooks/useLongPress.ts        # mobil long-press → edit mode
```

### Layout State Modeli
```ts
type WidgetSize = "s" | "m" | "l";  // 1col / 2col / 3col (desktop), mobilde hep tam
type WidgetLayout = { id: string; size: WidgetSize; visible: boolean; order: number };
type DashboardLayout = { version: 1; widgets: WidgetLayout[] };
```

- `localStorage` anahtarı: `dashboard:layout:lawyer:{userId}` ve `dashboard:layout:client:{userId}`
- İlk yüklemede default layout, sonra kullanıcı değişiklikleri kaydedilir.
- "Sıfırla" → defaulta döner, onay dialog'u ile.

### Grid Sistemi
- Desktop: CSS grid `grid-cols-3` (lg) / `grid-cols-2` (md) / `grid-cols-1` (sm)
- Widget boyutu: S=`col-span-1`, M=`col-span-2`, L=`col-span-3`
- @dnd-kit `SortableContext` + `rectSortingStrategy`, `arrayMove` ile reorder
- Resize → boyut butonuna tıklayınca framer `layout` prop'u smooth geçiş yapar

### Entegrasyon
- `LawyerDashboardOverview.tsx` → eski monolit yapı `widgets/lawyer/*` parçalarına bölünür, `DashboardGrid` içine sokulur.
- `ClientDashboard.tsx`'in overview bölümü (mevcut Active Case + appointments + balance kartları) `widgets/client/*` parçalarına bölünür, ana sayfa `<DashboardGrid role="client" />` çağırır.
- Mevcut `onTabChange` / navigate çağrıları widget prop'larıyla pass-through.

### Erişilebilirlik & Mobil
- @dnd-kit klavye sensörü (Tab + Space + ok tuşları) aktif
- Edit mode'da `aria-grabbed`, kartlarda `aria-label="Widget'ı sürükleyerek taşı"`
- Mobil: `TouchSensor` activation distance 8px, long-press 500ms ile mode aç
- Edit mode'da ana sayfa kaydırması iOS misali yumuşak; widget sürüklenirken `overflow-hidden` body'de değil, scroll lock kapalı

### Performans
- `motion.layout` ile smooth resize/reorder, ancak çok widget olmadığı için maliyet düşük
- Sparkline verileri lazy (görünür olunca fetch)
- Her widget kendi `React.memo`'lu

### QA / Kabul Kriterleri
- Düzenle → wiggle başlar, sürükle → konum değişir, − → kaldır → Widget Ekle'den geri eklenebilir
- Boyut değişince diğer widget'lar smooth yeniden akar
- Sayfa yenilenince layout korunur
- Mobilde long-press ile mode açılır, tek kolon, drag çalışır
- "Sıfırla" default'a döner
- Edit mode'da widget içleri tıklanabilir değildir (sadece reorder/resize/remove)
- Tüm mevcut özellikler (KPI'lar, randevular, mesajlar, davalar, finans, profil skoru, müvekkil aktif dava timeline'ı) korunur — sadece sarmalayıcı değişir.

Onaylarsan `@dnd-kit` kurulumu + dosya iskeleti + avukat panelinden başlayıp müvekkile geçiyorum.