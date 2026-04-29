## Amaç

Sistemdeki **76+ adet pop-up/modal** (zorunlu belge yükleme, ön değerlendirme, ödeme, KVKK, randevu, sözleşme, vb.) mobilde tutarlı şekilde:

- **Aşağıdan yukarı** (bottom-sheet) açılsın, ortada zıplamasın
- **Aşağı sürükleyerek (swipe-down)** kapatılabilsin
- **Sağa-sola yatay swipe** ile çoklu adım/sekme arasında geçilebilsin (uygunsa)
- **Küçük ve okunaklı** tipografi (mobil: text-sm/xs, başlık text-base) kullansın
- **Kenarlardan boşluk** (px-4) ve içerik için **rahat padding** olsun
- Üstte **drag handle** (sürükleme tutamacı) görünsün
- **safe-area-inset** ile çentik/home-bar'a saygı duysun

Masaüstünde mevcut merkez modal davranışı korunur — değişiklik **sadece `< md` breakpoint** için aktif olur.

## Strateji: Tek Noktadan Çözüm

Her bir modali tek tek değiştirmek yerine, sistemin tabanındaki **2 primitive**'i güncellemek tüm modalleri otomatik mobil-optimize eder:

1. `src/components/ui/dialog.tsx` → `DialogContent`
2. `src/components/ui/alert-dialog.tsx` → `AlertDialogContent`

Bu iki dosya tüm `Dialog`/`AlertDialog` kullanımlarının arkasında olduğu için, burada yapılacak responsive değişiklik **76 dosyaya otomatik yansır**.

## Yapılacaklar

### 1. Yeni Mobil-Aware Bottom Sheet Wrapper

`src/components/ui/responsive-dialog.tsx` adında yeni bir bileşen oluştur:

- `useIsMobile()` hook'u ile breakpoint algıla
- Mobilde **`vaul` (Drawer)** primitive'i kullan (zaten projede yüklü, `drawer.tsx`'te var)
  - Aşağıdan yukarı slide-in
  - Native swipe-down to dismiss
  - Üstte drag handle (zaten var)
  - `max-h-[90vh]`, `rounded-t-2xl`, `pb-safe`
- Masaüstünde mevcut `Dialog` primitive'i kullan
- API yüzeyi mevcut `Dialog`/`DialogContent`/`DialogHeader`/`DialogTitle` ile **birebir aynı** olsun (drop-in replacement)

### 2. Mevcut `dialog.tsx`'i Mobil-Responsive Yap

Geriye uyumluluk için `DialogContent`'in className'lerini mobilde alttan açılır yap:

```text
mobil  (<md):  inset-x-0 bottom-0 top-auto translate-x-0 translate-y-0
              rounded-t-2xl rounded-b-none w-full max-w-full
              max-h-[90vh] p-4 pb-[max(1rem,env(safe-area-inset-bottom))]
              data-[state=open]:slide-in-from-bottom
              data-[state=closed]:slide-out-to-bottom
              + üstte drag handle (görsel, swipe vaul ile değil css ile)

masaüstü (≥md): mevcut merkez davranışı (değişiklik yok)
```

Aynı şey `AlertDialogContent` için.

### 3. Tipografi Küçültme (Mobil)

`DialogTitle`/`DialogDescription`/`AlertDialogTitle`/`AlertDialogDescription`:
- Mobilde `text-base` başlık, `text-xs` açıklama
- Masaüstünde mevcut `text-lg`/`text-sm` korunur

### 4. Header/Footer Mobil İyileştirme

`DialogHeader`/`DialogFooter`:
- Mobilde `gap-2`, `px-1` boşluklar
- `DialogFooter` butonları mobilde **alta sabitlenir** (`sticky bottom-0 bg-background pt-2`)
- Butonlar **tam genişlik (`w-full`)** dikey yığınlanır

### 5. Sürüklenebilir Drag Handle

Mobil modal'ın üstüne her zaman görünen küçük tutamak ekle:

```text
<div className="md:hidden mx-auto mt-1 mb-3 h-1.5 w-12 rounded-full bg-muted-foreground/30" />
```

### 6. Sağa-Sola Swipe (Çoklu Adımlı Modaller)

Çoklu adımı olan kritik modaller için (`AppointmentBooking`, `LawyerRequiredDocuments`, `CasePartyInfoReview`, `ServiceContractModal`, `PaymentPlanNegotiation`):
- Adımlar arası `framer-motion`'un **`drag="x"` + `onDragEnd`** ile yatay swipe
- Alt kısımda **dot indicator** (●○○) — hangi adımda olduğun görünür
- Bu özellik sadece bu 5 bileşene **opt-in** olarak eklenir, geri kalan modaller yalnızca dikey swipe-to-dismiss alır

### 7. Spot-Check & Düzeltme

Aşağıdaki kritik modalleri mobilde gözle kontrol et ve gerekiyorsa içlerindeki `max-w-2xl`, `h-[600px]` gibi sabit ölçüleri `w-full` / `h-auto` ile değiştir:

- `LawyerRequiredDocuments.tsx` (zorunlu UYAP belgesi yükleme)
- `CaseApplicationModal.tsx` (ön değerlendirme sunma)
- `AppointmentBooking.tsx` (randevu seçme adımları)
- `ServiceContractModal.tsx` (sözleşme onayı)
- `KVKKConsent.tsx`
- `DepositPaymentModal.tsx`, `RemainingPaymentModal.tsx`, `SessionPaymentModal.tsx`
- `PaymentPlanNegotiation.tsx`
- `MFASetupModal.tsx`, `PhoneVerificationPopup.tsx`
- `UrgentConsultationModal.tsx`
- `MicroServiceCheckoutDialog.tsx`, `SubscriptionCheckoutDialog.tsx`
- `lawyer-clients/QuickStatusReportModal.tsx`, `QuickPaymentLinkModal.tsx`, `QuickDocumentDropzone.tsx`
- `lawyer-case-files/CreateCaseFileModal.tsx`, `AddManualStep.tsx`

## Teknik Detaylar

- **Breakpoint**: `md` (768px) — `useIsMobile()` (mevcut hook, 768px eşik)
- **Animasyon**: Tailwind `data-[state=*]:slide-*` + `vaul`'un native drag fizikleri
- **Erişilebilirlik**: Radix focus-trap, `aria-describedby` korunur; drag handle `aria-hidden`
- **Safe area**: `env(safe-area-inset-bottom)` iOS notch desteği
- **Backward compat**: Mevcut tüm `<Dialog>`/`<AlertDialog>` kullanımları **değiştirilmeden** çalışır; yalnızca CSS/responsive sınıflar genişletilir
- **Bağımlılık**: `vaul` zaten yüklü (drawer.tsx kullanıyor), `framer-motion` muhtemelen yüklü — yoksa eklenecek

## Dosya Değişiklikleri

**Düzenlenecek (2 temel + ~17 spot-fix):**
- `src/components/ui/dialog.tsx` — mobilde bottom-sheet davranışı
- `src/components/ui/alert-dialog.tsx` — mobilde bottom-sheet davranışı
- Yukarıdaki kritik modallerde `max-w-*` / sabit yükseklik düzeltmeleri

**Yeni:**
- `src/components/ui/responsive-dialog.tsx` — opsiyonel: gelecekteki yeni modallerin Drawer+Dialog hibridi olarak kullanması için

**Test:**
- Preview'da viewport'u 390x844'e küçültüp `LawyerRequiredDocuments`, `AppointmentBooking`, `KVKKConsent`, `DepositPaymentModal` ekranlarını gözle doğrula.

## Kapsam Dışı

- Toast'lar (zaten mobil-uyumlu)
- Sayfa-içi `Popover`/`HoverCard` (modal değil)
- Sidebar `Sheet` (zaten yan-açılır, mobilde sorun yok)

Onayladığında uygulamaya başlarım.