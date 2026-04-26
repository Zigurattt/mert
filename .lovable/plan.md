
# Plan — Müvekkil Deneyimi Temizliği ve Dashboard Genişletmesi

Talepleri 8 başlıkta tek bir sprintte topluyorum. Hepsi `code--write` / `code--line_replace` ile yapılır, DB değişikliği yoktur — yalnızca UI/data-fetch katmanı.

---

## 1) Ana sayfada "dava ilanı verin" dilini kaldır (SaaS pivot ile uyumlu)

**Sorun:** Faz 1-8'de "ilan/başvuru/komisyon" sözlüğünden uzaklaşmaya karar vermiştik ama `Home.tsx` hâlâ `CaseListingHero` (eski "Dava İlanı Verin" CTA'sı) ve `HowItWorks` içindeki "Dava İlanı Verin" kolonunu gösteriyor.

**Yapılacak:**
- `src/pages/Home.tsx`'ten `CaseListingHero` section'ını çıkar.
- `src/components/CaseListingHero.tsx` dosyası zaten "Danışmanlık Talebi" diline geçmiş (steps & başlıklar OK), ancak ana sayfada **iki kez** dava-ilanı vurgusu olmasın diye sadece `PlatformShowcase` + `HowItWorks` kalsın. CaseListingHero kullanımdan kaldırılır (dosya silinmez, sadece import edilmez).
- `src/components/ui/how-it-works.tsx` içinde **Yol 2: "Dava İlanı Verin"** bloğu (satır ~1653-1671) **"Danışmanlık Talebi Oluşturun"** olarak yeniden adlandırılır; "Dava İlanı" rozetleri "Danışmanlık Talebi" yapılır (satır 256, 485, 1244, 1247, 1272, 1274, 1528-1529, 1670-1671, 1604).
- `PlatformShowcase.tsx`'te "Dava İlanı Aç / Dava İlanı Oluşturma" metinleri "Danışmanlık Talebi Oluştur" olarak güncellenir (satır 1219, 1510, 1642).

## 2) Ön Değerlendirmeler (`/basvurularim`) sidebar'a entegre

**Sorun:** `MyApplications.tsx` `ClientLayout` dışında, kendi `Header`'ını mount ediyor → ClientSidebar görünmüyor.

**Yapılacak:**
- `src/App.tsx`'te `/basvurularim` rotasını `<Route element={<ClientLayout />}>` bloğunun içine taşı.
- `MyApplications.tsx`'i içerik-only bileşene indir (`Header`/`Footer`/`MeshGradientBackground` kaldır, ClientLayout zaten sağlıyor). Aynı pattern'i `/dava-takip`, `/randevularim`, `/odeme-planlarim` için de uygula → bunlar da sidebar'lı olsun.

## 3) Müvekkil profili Header çakışması ve işlevsellik

**Sorun:** `/profil` (`ProfileSettings.tsx`) hem global Header hem ClientSidebar bağlamı dışında; içerik header'ın altına giriyor ve müvekkil için lawyer-spesifik alanlar (bar_association vs.) görünüyor.

**Yapılacak:**
- `/profil`'i ClientLayout içine taşı (sidebar tutarlılığı).
- `ProfileSettings.tsx`'te kendi `<Header />`/`<Footer />`/`<MeshGradientBackground>` sarmalayıcılarını kaldır, `pt-20` yerine `pt-6` ile container yapısına geç.
- Müvekkil rolü için sekmeleri sadeleştir: **Profil Bilgileri, Güvenlik (2FA + şifre), Bildirimler, KVKK** kalır; "Çalışma Saatleri / Avukat Belgeleri" sekmeleri yalnızca `user_type === "lawyer"` ise render edilir (zaten profil tipi metadata'dan alınıyor).
- Avatar yükleme + isim/telefon/şehir kayıt akışını `clients` tablosuna `update` ile bağla (mevcut `lawyers` update'in yanı sıra rol bazlı dispatch).

## 4) Müvekkil mesajlaşma — demo modu aktif + çöp tıklamalar temizlensin

**Sorun:** Demo modda `ClientMessagesPanel` MOCK_CLIENT_APPOINTMENTS yüklüyor ama tıklanınca seçilen mock görüşmenin üstüne `<DemoSecureMessaging />` açılıyor — orada gerçek aksiyon yok ve "kilitli" kart sayısı çok. Ayrıca `enabled=false` olan kartlar da DOM'da yer kaplıyor.

**Yapılacak:**
- `ClientMessagesPanel.tsx`:
  - Demo modda **3 adet** zengin mock konuşma göster (her biri için son mesaj önizlemesi + okunmamış sayısı + statü rozeti). Tıklayınca `DemoSecureMessaging`'e mock konuşma kimliği geçir.
  - `DemoSecureMessaging` halihazırda mevcut → mock metinleri zenginleştir (avukatın 3 cevap, müvekkilin 2 cevap; "yazıyor" göstergesi).
  - Onay bekleyen / iptal edilmiş kartları varsayılan olarak **gizle**, sadece "Tümünü göster" toggle'ıyla açılsın. Kullanıcı yalnızca aktif (mesajlaşılabilir) konuşmaları görür.
  - "Mesaj/Belge/Video" mini etiketleri tıklanabilir hâle gelir (kart açıldığında sırasıyla ilgili tab'a scroll/odak).

## 5) Finans sayfasını zenginleştir

**Sorun:** `/musvekkil-finans` çok minimal; ödeme yöntemi, kalan taksit grafiği, ödeme planları yok.

**Yapılacak:** `ClientFinance.tsx`'i 4 bölümlü panele dönüştür:
1. **Bakiye + Bekleyen Ödemeler** (mevcut `ClientBalancePanel` + `PendingPaymentRequests`).
2. **Aktif Ödeme Planları** — `ClientPaymentPlansPanel` bileşenini buraya inline ekle (sadece "active/in_progress" plan kartları, "Tüm planlar →" linkiyle `/odeme-planlarim`'a).
3. **Kalan Taksit Grafiği** — `lawyer-clients/MonthlyPaymentChart.tsx`'in client-versiyonu: `installment_payments` tablosundan müvekkilin tüm randevuları için `due_date` × `amount` aylık gruplanıp `recharts BarChart` ile gösterilir. Demo modda mock veri.
4. **Ödeme Yöntemleri özet kartı** — kullanıcının daha önce kullandığı kart son 4 hane + EFT referansları (kart için `payment_transactions.metadata.card_last4`, EFT için `metadata.eft_reference`). Yeni yöntem ekleme placeholder'ı (Iyzico CardSafe ileride).

## 6) Avukat arama bilgilendirmeleri tek renge + tasfiyede yer almasın

**Sorun:** `LawyerSearch.tsx` satır 1175-1182 arası `ADVISORY_TEXT`, `LEGAL_DISCLAIMER`, `RANDOM_ORDER_DISCLAIMER` üç farklı renk/icon ile birikmiş; ayrıca tasviye/tavsiye blokları kart üst kısmında lawyer-card içine sızıyor.

**Yapılacak:**
- `LawyerSearch.tsx` 1175-1182 üç bilgilendirmeyi **tek bir nötr `bg-muted/40 border border-border` info kartı** içinde, aynı `text-muted-foreground` rengi ve tek `<Info>` ikonuyla göster. Madde-madde ul ile sırala.
- Aynı bloğun lawyer-card grid'inin **dışında ve tek seferlik** üstte yer almasını sağla; kart başına tekrar etmez.
- `LEGAL_DISCLAIMER`'in 205. satırdaki üst-banner kullanımını da aynı kart stiline çek.

## 7) Aktif Davalarım için geliştirmeler

**Sorun:** `/musvekkil-davalarim` "Aktif Davalar" sekmesi `<CaseTracker />` (DashboardExtensions'tan) — basit liste; ilerleyiş, son aktivite, sonraki aksiyon yok.

**Yapılacak:** `CaseTracker`'ı (veya yeni `ClientActiveCasesGrid` bileşenini) şöyle zenginleştir:
- **Pizza-tracker** ilerleme barı: `case_file_steps` tablosundan adımlar çekilir, `progress_percentage` `lawyer_case_files` üzerinden okunur.
- **Sonraki Aksiyon** rozeti (örn. "Belge bekliyor", "Duruşma 14 Mart", "Ödeme 1.200 ₺"). Veriler: `case_file_steps WHERE is_completed=false ORDER BY due_date ASC LIMIT 1` + `installment_payments WHERE status='payable'`.
- **Avukat avatarı + son mesaj** (mini önizleme).
- **Hızlı aksiyonlar:** `Belge Yükle`, `Mesaj Gönder`, `Randevu Al`, `Detay`. Tüm butonlar gerçek rotalara bağlı.
- **Filtre/arama** üstte: durum (Aktif/Beklemede/Tamamlandı) + uzmanlık alanı.
- Demo modda `MOCK_CASE_TRACKER` zenginleştirilir (her kart için ilerleme yüzdesi + sonraki aksiyon).

## 8) Müvekkil ANA paneli — gerçek backend bağlama + işlevsel CTA'lar

**Sorun:** `ClientDashboard.tsx` zaten Supabase'ten veri çekiyor (clients/appointments/case_listings/messages/payment_transactions) ama:
- `QuickActions` butonu **"Yeni Başvuru"** → `/musvekkil-davalarim`'a gidiyor; bu artık **"Hukuki Destek Talebi"** olmalı ve `/musvekkil-dava-talebi`'ye (`ClientNewCaseListing`) gitmeli.
- "Randevu Al" butonu sadece liste sayfasına gidiyor; doğrudan `/musvekkil-avukat-ara` → seçilince `AppointmentScheduler` modalını tetikleyen flow daha mantıklı.
- Mock dışı `displayCases` zaten DB'den geliyor ama `CASE_STEPS` index'i `case_file_steps`'e bağlı değil — sadece `status` string'inden tahmin ediyor.

**Yapılacak:**
- `QuickActions` etiketleri ve hedefleri:
  1. **"Hukuki Destek Talebi"** → `/musvekkil-dava-talebi` (Plus ikonu, primary).
  2. **"Avukat Ara"** → `/musvekkil-avukat-ara`.
  3. **"Randevu Al"** → `/musvekkil-avukat-ara?action=schedule` (LawyerSearch sayfası query param ile ilk avukat kartına scroll + scheduler modalını otomatik açar — basit `useSearchParams` kontrolü).
  4. **"Mesaj Gönder"** → `/musvekkil-mesajlar`.
- `ActiveCaseCard`'da timeline'ı gerçekten `case_file_steps` üzerinden çek: `useEffect` ile en güncel aktif dava için `lawyer_case_files` + `case_file_steps` çağrısı yapılır, gerçek tamamlanan adım sayısı/index gösterilir.
- KPI satırına `from('installment_payments').select('count', { head: true }).eq('status','payable')` ile **"Bugün Ödenecek"** sayacı eklenir.
- `FinanceCard` "Son işlem" `payment_transactions`'tan güncel veriyi gösterir (zaten kuruluyor); demo veri etiketi `(Demo)` olarak işaretlenir.
- Realtime: `useCaseRealtime` zaten kurulmuş; `installment_payments` ve `case_file_steps` için iki yeni subscription eklenir → KPI ve aktif dava ilerleme barı canlı güncellenir.

---

## Beklenen sonuç

- Ana sayfa: tekil "Danışmanlık Talebi" anlatısı, "İlan" kelimesi yok.
- Müvekkil tüm sayfalarında (Profil, Ön Değerlendirmeler, Dava Takip, Randevularım, Ödeme Planlarım) tutarlı ClientSidebar + Header.
- Profil sayfası rol-bazlı, çakışmasız.
- Mesajlaşma demo modunda 3 anlamlı mock konuşma; gri "kilitli" gürültüsü gizli.
- Finans sayfası: bakiye + planlar + grafik + ödeme yöntemleri.
- Avukat arama bilgilendirme tek nötr panelde.
- Aktif Davalar: ilerleyiş barı, sonraki aksiyon, hızlı butonlar.
- Ana panel: 4 quick action canlı çalışır, KPI ve timeline gerçek `case_file_steps` + `installment_payments` verisi üzerinden.

**Etkilenecek dosyalar (~14):** `src/App.tsx`, `src/pages/Home.tsx`, `src/pages/MyApplications.tsx`, `src/pages/MyCaseTracker.tsx`, `src/pages/MyAppointments.tsx`, `src/pages/ClientPaymentPlans.tsx`, `src/pages/ProfileSettings.tsx`, `src/pages/ClientFinance.tsx`, `src/pages/ClientCases.tsx`, `src/pages/ClientDashboard.tsx`, `src/pages/LawyerSearch.tsx`, `src/components/ClientMessagesPanel.tsx`, `src/components/DemoSecureMessaging.tsx`, `src/components/DashboardExtensions.tsx` (CaseTracker), `src/components/ui/how-it-works.tsx`, `src/components/PlatformShowcase.tsx`. Yeni bileşen: `src/components/ClientPaymentChart.tsx`.

DB değişikliği yok; sadece okuma sorguları eklenir.
