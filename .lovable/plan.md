## Hedef
Ana sayfadaki "Panelinizi şimdi keşfedin" bölümündeki demo önizlemesini, gerçek `LawyerSidebar` ve `ClientSidebar` yapılarıyla birebir aynı yap. Sidebar'daki her madde (ana ve alt menüler) tıklanabilir olsun; ya o panele ait demo görünümü göstersin ya da o işlemin ne yaptığını anlatan pop-up açsın. Demo veriler dolu kalmaya devam etsin (KPI'lar, grafikler, listeler, mesajlar).

## Yapılacaklar

### 1) Sidebar yapısını gerçek panellerle eşle
`src/components/home/demo/mockData.ts` içindeki `LAWYER_SIDEBAR` ve `CLIENT_SIDEBAR` listelerini, `LawyerSidebar.tsx` ve `ClientSidebar.tsx` ile aynı hiyerarşide yeniden tanımla — gruplandırılmış (collapsible) yapı + alt maddeler.

**Avukat sidebar (gerçek):**
- Genel Bakış
- İş Akışı (highlight): Müvekkillerim · Davalar & Dosyalar · Duruşmalar & Süreler · Hizmet Kataloğum
- Talepler & Görüşmeler: Danışmanlık Talepleri · Ön Değerlendirmelerim · Stratejik Görüşmeler · Plan Önerileri
- Randevular & Takvim: Görüşmelerim · Takvim · Google Takvim · Müsaitlik
- Mesajlar
- Hukuki Araçlar: Dilekçe & Sözleşme · Emsal Karar · Sözleşme Analizi · Transkript Doğrula · Akademik Not · Arabuluculuk
- Finans: Gelir & Kazanç · Haftalık Hakediş · KYC · Abonelik
- Profil & Büro · Hesap Ayarları · Yardım

**Müvekkil sidebar (gerçek):**
- Genel Bakış
- Hukuki Süreçlerim (highlight): Aktif Davalarım · Talep & Ön Değerlendirmeler · Stratejik Görüşmelerim · Yeni Talep Oluştur
- Randevular & Takvim: Randevularım · Takvim
- Avukat Bul
- Mesajlar
- Finans: Ödeme Geçmişim · Ödeme Planlarım
- Profil · Yardım

Tipi şuna evrilt:
```ts
type DemoSidebarItem = {
  key: string; label: string; icon: LucideIcon; badge?: string;
  highlight?: boolean;
  children?: { key: string; label: string; icon: LucideIcon }[];
};
```

### 2) DemoSidebar'ı collapsible gruplara çevir
`src/components/home/InteractiveDemoShowcase.tsx` içindeki `DemoSidebar` komponentini şu şekilde güncelle:
- Tek seviyeli `SidebarItem` yerine yukarıdaki `DemoSidebarItem`'i kullan
- Grup başlığına tıklayınca `ChevronDown/Right` ile aç/kapa (gerçek sidebar gibi)
- Alt maddeler `ml-4 pl-3 border-l` indent + küçük ikon
- Aktif madde `bg-primary/10` ile vurgulansın; `highlight` gruplar `bg-primary/5`
- Mobilde mevcut chip-nav'i koru ama alt maddeleri de chip olarak (grup adı: alt) listele

### 3) Panel router'ı genişlet
`renderPanel(role, key, fire)` switch'ini her yeni `key` (alt menüler dahil) için kapsasın:
- Mevcut ana panelleri (overview, requests/cases/appointments/messages/finance/profile/documents) yeniden kullan
- Yeni alt key'ler için ya **specific demo panel** ya da **generic placeholder panel**:
  - `GenericFeaturePanel({ title, subtitle, fire, actionId })` — içinde başlık, kısa açıklama, "Bu özelliği dene" butonu (popup açar) ve ilgili demo veriden mini bir kart (örn. son 3 müvekkil, son 3 hakediş)
- Mapping örnekleri:
  - lawyer `workspace-clients` → mevcut müvekkil listesi mockuna dayanan grid
  - lawyer `workspace-cases` → mevcut `LawyerCases` paneli
  - lawyer `workspace-hearings` → yeni demo: yaklaşan duruşmalar listesi
  - lawyer `listings-hub` → mevcut `LawyerRequests`
  - lawyer `appointments-hub-calendar/gcal/availability` → generic + popup
  - lawyer `tools-hub-*` → generic + popup ("Bu araç dilekçe/sözleşme/emsal arar...")
  - lawyer `finance-payouts/kyc/subscription` → generic + popup
  - client `matters-aktif/ilanlarim/strateji/yeni-talep` → mevcut ClientCases / ClientNewRequest panelleri
  - client `schedule-*` → mevcut ClientAppointments
  - client `finance-*` → mevcut ClientFinance

### 4) Tıklanan her şey pop-up açsın
- **Sidebar alt maddesi**: önce panel görünümünü göster, üstte küçük "ℹ Bu sayfa ne yapar?" linki — `fire(key)` ile `DemoActionDialog` açar
- **Panel içi butonlar**: zaten `fire(actionId)` çağırıyor — yeni eklenenler için `demoActions.ts` içine yeni `id`'ler ekle:
  - `workspace-clients`, `workspace-hearings`, `tools-petition`, `tools-research`, `tools-contract-analysis`, `tools-transcript`, `tools-academic`, `tools-mediation`, `finance-payouts`, `finance-kyc`, `finance-subscription`, `gcal-connect`, `availability-edit`, `client-strategy-sessions`, `client-payment-plans`, `help-center` vs.
- Her actionId için `title`, `description`, `icon`, `bullets[]`, `cta` (CTA = "Hesap aç ve dene")

### 5) "Bu sayfa ne yapar?" otomatik popup
Her panel render edildiğinde, kullanıcı sidebar'dan ilk seçimde **otomatik popup ÇIKMASIN**; sadece ufak bir bilgi rozeti üstte dursun (ör. `Badge` "Bu sayfa demo · Detay için tıkla"). Tıklayınca `fire(activeKey)` çalışır. Bu sayede gezinme akıcı kalır.

### 6) Mock verileri çoğalt
`mockData.ts`'e ekle:
- `LAWYER_HEARINGS` (yaklaşan duruşmalar — 5 satır)
- `LAWYER_CLIENTS` (10 müvekkil grid'i için)
- `LAWYER_SERVICES` (hizmet kataloğu kartları)
- `LAWYER_PAYMENT_PLANS`
- `CLIENT_PAYMENT_PLANS`
- `CLIENT_STRATEGY_SESSIONS`

## Etkilenecek dosyalar
- `src/components/home/demo/mockData.ts` — sidebar yapısını grupla, ek mock veriler
- `src/components/home/InteractiveDemoShowcase.tsx` — DemoSidebar'ı gruplu/collapsible yap, router'ı genişlet, GenericFeaturePanel ekle, "Bu sayfa ne yapar?" rozeti
- `src/components/home/demo/demoActions.ts` — yeni actionId tanımları
- (opsiyonel) `src/components/home/demo/GenericFeaturePanel.tsx` — yeni dosya

## Compliance notları (korunacak)
- Avukat sıralaması yok, fiyat/yıldız gösterimi yok
- Mock isimler "(Demo)" etiketli kalacak
- "ihale/başvuru/komisyon" terminolojisi yok — yalnızca "talep/ön değerlendirme/danışmanlık"
- DEMO badge browser frame'in üst sağında
