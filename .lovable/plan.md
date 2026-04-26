# TBB Tam Uyum Yol Haritası — "Aracı Hizmet Sağlayıcı"dan "Yazılım/Yer Sağlayıcı"ya Yapısal Geçiş

9 Ağustos 2024 yönetmeliği artık baroların **uyarı vermeden doğrudan soruşturma** açmasına izin veriyor. Bu yüzden aşağıdaki 5 maddelik yol haritası "kozmetik etiket değişikliği" değil, **mimari bir yeniden konumlandırma** olarak uygulanacak. Mevcut hafıza ve kod tabanında bulduğum boşlukları aşağıda **gerçek dosya/satır kanıtlarıyla** listeliyorum, sonra fazlara böleceğim.

---

## 🔍 Tespit Ettiğim Mevcut Boşluklar

### Boşluk 1 — Avukatlar hâlâ "menü gibi" özel fiyat girebiliyor

- `src/components/PricingSection.tsx`'in başlığı SaaS, ama:
- `src/pages/LawyerSearch.tsx:104,121,292,365` → `lawyer_services.price` müvekkile gösteriliyor.
- `src/components/CaseApplicationModal.tsx:107-114` → avukat servis fiyatlarını çekip müvekkile "tahmini fiyat aralığı" hesaplıyor.
- `src/components/LawyerServicesManager.tsx` (varolan) → avukatlara serbest fiyat menüsü oluşturma izni veriyor.
- → **Bu, "fiyat reklamı" olarak yorumlanabilir; kaldırılması gerekiyor.**

### Boşluk 2 — Hâlâ %5+%5 yüzdelik komisyon kesiliyor

- `src/lib/marketplace/feeCalculator.ts:61-62` → `STANDARD_CLIENT_RATE = 0.05` ve `STANDARD_LAWYER_RATE = 0.05`
- `src/lib/security/transactionFee.ts:29` → `calculateProjectFees(lawyerAmount, "STANDARD")` her vekâlet ödemesinde hâlâ tetikleniyor.
- `src/components/payment/LawyerPaymentPlanForm.tsx:78` → her taksitte yüzdelik komisyon.
- → **Memory'deki "12% total fee" kuralı ve `marketplace-monetization-and-pricing-v2` hibrit modeli bu prensibe aykırı; tamamen SaaS'a geçilmeli.**

### Boşluk 3 — "Acil Danışmanlık" CTA'sı doğrudan yönlendirme reklamı gibi

- `src/components/UrgentConsultationCTA.tsx` ana sayfada büyük "Hemen Şimdi Görüş" pop-up çağrısı.
- Memory `features/urgent-vip-consultation` "2x ücret + ilk kabul eden avukat" → bu **doğrudan yönlendirme**.
- → 9 Ağustos kararıyla "kullanıcıyı belirli avukata yönlendiren reklam" kapsamına girer.

### Boşluk 4 — "Marketplace" dilini hâlâ kullanan UI parçaları

- `src/components/CaseListingHero.tsx` "Avukatlar Dosyanızı İncelesin" + büyük CTA → hâlâ "iş getirme" hissi veriyor.
- `src/components/PlatformShowcase.tsx`, `BlogSection`'da yer alan dil kısmen marketplace.
- Memory `case-listing/client-form-logic-v4` "Hukuki Danışmanlık Talebi" terimine geçti ama **ana sayfa görsel dili hâlâ ilan/başvuru hissiyatını verebiliyor.**

### Boşluk 5 — Avukatların paylaşabileceği bilgi/makale altyapısı yok

- `src/pages/Blog.tsx` → sadece **platform tarafından** yayınlanan makaleler.
- Avukatların **kendi mesleki makalesini** paylaşacağı (uzmanlığını reklamsız gösterme) bir altyapı bulunmuyor.

---

Avukatın kendi fiyatını yazması reklam yasağına girerken, yasal tarifeyi göstermek hukuki bir bilgidir.

- **Avukatlarin hizmeletlerini görüntülerken artik resmi olan Ücret Simülatörü:** Sitede her dava türü için 2025-2026 Avukatlık Asgari Ücret Tarifesi'ni (AAÜT) temel alan otomatik bir hesaplayıcı sunun. Kullanıcı dava değerini girdiğinde, ödemesi gereken "minimum vekalet ücreti" ve "resmi harç/masraf" kalemlerini görsün. Bu, Bakanlığın "hukuk okuryazarlığı" hedefiyle tam uyumlu bir "bilgilendirme" faaliyetidir.
- &nbsp;

Fazlari uygulamadan önce bunlari da not al:Anladım, araştırmadan elde ettiğimiz yasal verileri ve LegalTech trendlerini, sunduğunuz 5 fazlı Lovable uygulama planına entegre ederek raporu güncelledim. Bu yeni versiyon, platformunuzu sadece bir "yazılım/yer sağlayıcı" olarak konumlandırarak TBB'nin 9 Ağustos 2024 reklam yasağı güncellemelerine tam uyumlu hale getiriyor ve müvekkil tarafındaki gelir modellerini yasal çerçevede detaylandırıyor

Sorduğunuz karar noktalarına dair önerilerim şunlardır:

1. **Faz 2 SaaS Geçişi:** Mevzuat riski (9 Ağustos yönetmeliği) çok yüksek olduğu için **hemen sıfırlamanızı** ve avukatlara 30 günlük ücretsiz deneme süresi tanımlayarak abonelik sistemini başlatmanızı öneririm.
2. **Faz 1 Fiyat Gizleme:** Avukatın saatlik ücretini tamamen gizleyin. Sadece **"AAÜT Minimum: $X$ TL"** ibaresini gösterin. Avukatın çarpanı (1.2x vb.) sadece sistemin arkasında eşleşme algoritması için kullanılabilir ama müvekkile yansıtılmamalıdır.
3. **Faz 3 Acil Hat:** Modülü tamamen kaldırmak yerine, **"Kayıtlı müvekkilin kendi avukatına acil bildirim atması"** şeklinde daraltmanız, mevcut müşteri sadakati için daha iyidir.
4. **Faz 5 Makale Sistemi:** Bunu **ayrı bir epic** olarak bir sonraki aşamada detaylandırmamız daha sağlıklı olur; çünkü moderasyon arayüzü ve yasal filtreleme sistemi (regex/AI) başlı başına büyük bir iş yüküdür.

Lovable planında Faz 1'den başlamaya hazır mısınız?

## 🗺️ 5 Fazlı Uygulama Planı

### **Faz 1 — Ücret Şeffaflığı: AAÜT Sabit Menü, Avukatın "Özel Fiyat" Yetkisini Kaldır**

**Amaç**: Avukatın belirleyici olduğu hiçbir fiyat müvekkile gösterilmeyecek. Sadece **TBB AAÜT 2026 asgari ücreti** sabit gösterilecek; gerçek ücret müvekkil-avukat arasında sistem dışında konuşulacak.

**Değişiklikler**:

1. `**src/components/LawyerServicesManager.tsx**` → "Hizmet fiyatı" alanı kaldırılır, sadece **"Sunduğum hizmet türleri"** (ad + açıklama, fiyat yok) seçilir.
2. `**src/pages/LawyerSearch.tsx**` → Avukat kartlarında ve `LawyerServiceDetailsModal`'da fiyat satırları kaldırılır. Yerine sabit:
  > "Bu hizmet türü için TBB 2026 AAÜT asgari ücreti: **{baseFee} TL**'dir. Gerçek vekâlet ücreti ön görüşme sonrasında siz ve avukat arasında AAÜT çerçevesinde belirlenir."
3. `**src/components/CaseApplicationModal.tsx**` → "Önerilen vekâlet ücreti" alanı **kaldırılır**. Avukat sadece:
  - "Bu dosyayı değerlendirebilirim" (Evet/Hayır)
  - "Ön görüşme bedeli" (mahsup edilebilir, AAÜT %20'siyle sınırlı, alt sınır 500 TL)
  - "Mesleki ön değerlendirme notu" (TBB filtresinden geçer — eski savcı, garanti, başarı oranı yasak)
4. **DB Migration**: `lawyer_services.price` kolonu **deprecate** edilir (silinmez, geriye dönük), yeni `service_offerings(lawyer_id, service_id, is_offered, scope_notes)` tablosu eklenir.
5. **Memory güncelleme**: `features/lawyer-services-pricing-model` → "AAÜT sabit gösterim, avukat fiyatı gizli" kuralı eklenir.

---

### **Faz 2 — Gelir Modelini %100 SaaS'a Çevir, İşlem Komisyonunu Sıfırla**

**Amaç**: Müvekkil ödemelerinden **hiçbir** kesinti yapılmayacak. Tek gelir kaynağı **avukat aylık abonelik bedeli**. Platformun KVKK/sözleşmesel statüsü "Yer Sağlayıcı" olur.

**Değişiklikler**:

1. `**src/lib/marketplace/feeCalculator.ts**`:
  - `STANDARD_CLIENT_RATE = 0` ve `STANDARD_LAWYER_RATE = 0` yapılır.
  - `calculateProjectFees(lawyerNet)` artık `lawyerGross = lawyerNet`, `clientFee = 0`, `bankFee = 0` döner (bank fee de POS sağlayıcı tarafından doğrudan avukatın hesabına kesilir).
  - `MIN_STANDARD_PLATFORM_FEE = 0`.
  - **Mikro hizmetler** (`CONSULTATION_BASIC`, `PETITION` vb.) **kaldırılır** — bunlar da "iş getirme" sayılabilir.
2. `**src/lib/security/transactionFee.ts**` → `PLATFORM_FEE_RATE = 0`.
3. **Yeni model — Iyzico Marketplace / Doğrudan IBAN aktarımı**:
  - Müvekkil ödediğinde para **doğrudan avukatın IBAN'ına** geçer (escrow süresi sonunda).
  - Platform sadece **escrow muhafızı** olur, kuruş kesinti almaz.
  - `iyzico-payment-callback`, `escrow-auto-release` edge function'ları gözden geçirilir.
4. `**src/components/PricingSection.tsx**` → Stajyer plan kaldırılır (free trial 14 gün), **sadece avukat abonelikleri** kalır:
  - Profesyonel: 1.490 ₺/ay (yazılım kullanımı, AI dilekçe asistanı, dosya takip)
  - Kurumsal: 4.990 ₺/ay (çoklu kullanıcı, sekreter hesabı)
5. `**src/components/lawyer-clients/PaymentFlowInfo.tsx**` → "Yazılım Lisans Bedeli %5" satırı **kaldırılır**, yerine: *"Bu işlemden platform hiçbir kesinti almaz. Tüm ödeme net olarak IBAN'ınıza aktarılır. Yazılım kullanımı için aylık abonelik dışında ödeme yapmazsınız."*
6. **DB**: `installment_payments`, `payouts` tablolarındaki `platform_fee_amount` kolonları sıfırlanır; yeni `subscription_invoices` tablosu zaten varsa devam, yoksa oluşturulur.
7. **Memory güncelleme**:
  - `business-rules/marketplace-monetization-and-pricing-v2` ve `business-rules/financial-calculation-details` → **arşivlenir / silinir**.
  - Yeni: `business-rules/saas-only-revenue-model` → "İşlem komisyonu yok, sadece avukat aboneliği".
  - `Core` index'teki "12% total fee" satırı kaldırılır.
8. Müvekkil Tarafı:  icinse : ödeme sistemi kolayligi görüsme mesahlaslama dava takibi ve "Hukuki Süreç Takip Paneli" satın. Bu hizmetler "yazılım satışı" olduğu için avukatlık kanununa aykırı değildir.

---

### **Faz 3 — Yönlendirme Yasakları: Pop-up CTA'ları, "Acil Danışmanlık" ve Sıralı Yönlendirmeyi Kaldır**

**Amaç**: Hiçbir kullanıcı belirli bir avukata "yönlendirilmeyecek". Liste tarafsız, popup yok.

**Değişiklikler**:

1. `**src/components/UrgentConsultationCTA.tsx**` → ana sayfadan **kaldırılır**. Yerine küçük bir bilgi kartı: *"Acil hukuki sorularınız için Avukatlık Hattı veya bulunduğunuz baronun nöbetçi avukat sistemini arayın."* + 175/baroNobetciAvukat numara linki (avukatımdan'a değil, **baroya** yönlendirir).
2. `**src/components/UrgentConsultationModal.tsx**` + edge function'lar (`urgent-consultation-checkout`, `urgent-consultation-expire`) deprecate edilir veya **sadece mevcut müvekkillerin kendi avukatlarına acil mesaj** atabileceği bir şekle döner ("ilk kabul eden avukat" mantığı kaldırılır).
3. `**src/components/Header.tsx**` ve diğer yerlerdeki pop-up "Avukat öner" / "Şimdi avukatla görüş" CTA'ları taranır → kaldırılır.
4. **Sıralama tarafsızlığı doğrulama**: `LawyerSearch` zaten deterministik rotasyon kullanıyor (memory `tbb-advertising-ban-technical-shield`), ama **filtreleme dışında "Önerilen avukat" / "Öne çıkan" hiçbir bölüm kalmadığını** denetlerim.
5. `**SaveLawyerButton**` kalır (kullanıcı kendi seçimi), ama "Bu avukatla şimdi randevu al" pop-up'ları yumuşatılır → sadece "İletişim formu" linki.
6. **Memory güncelleme**: `features/urgent-vip-consultation` → arşivlenir; yeni `constraints/no-lawyer-direct-routing` eklenir.

---

### **Faz 4 — Pazaryeri Dilinden Bilgi Portalına: UX Yeniden Konumlandırma**

**Amaç**: Ana sayfa ve giriş akışı bir "iş ilan platformu" değil, "hukuk bilgi merkezi" gibi hissettirecek.

**Değişiklikler**:

1. `**src/pages/Home.tsx**` sıralama yeniden:
  - 1. Hero: "Türkiye'nin Hukuk Bilgi Portalı" (avukat değil, **bilgi** odaklı slogan)
  - 2. **Yeni**: "Bu Hafta Öne Çıkan Hukuk Konuları" (avukat makaleleri — sıralama deterministik)
  - 3. **Yeni**: "Hukuki Sorunuz mu Var?" (KVKK/borçlar/iş hukuku konu özetleri + ücretsiz bilgi makaleleri)
  - 4. Avukat dizini (sadece "Doğrulanmış avukatlar listesi" şeklinde, CTA olmadan)
  - 5. Yazılım abonelikleri (sadece avukat hedefli)
2. `**src/components/CaseListingHero.tsx**` → "Danışmanlık Talebi" CTA'sı **küçültülür**, ana sayfada **bilgi makalelerinin altına** taşınır. Buton metni: *"Hukuki konunuz hakkında bilgi makaleleri inceleyin"*.
3. `**src/components/PlatformShowcase.tsx**` → "Avukat değer önerisi" sekmesi → "Yazılım özellikleri" sekmesine dönüşür (dijital ofis, dosya takip, AI dilekçe).
4. **Yeni sayfa: `/hukuk-rehberi**` → kategorize edilmiş ücretsiz bilgi makaleleri (SEO odağı).
5. `**Header.tsx**` menüsü: "Avukat Bul" → "Avukat Dizini" + "Hukuk Rehberi" (yeni) + "Hukuk Araçları".

---

### **Faz 5 — Avukat Makale/Bilgi Yayınlama Modülü (Reklamsız Uzmanlık Gösterimi)**

**Amaç**: Avukat "ben en iyiyim" diyemez, ama **mesleki bir makale yazıp** bilgi paylaşarak uzmanlığını dolaylı gösterebilir. TBB Madde 7'ye uygun.

**Yeni özellikler**:

1. **DB**:
  ```sql
   CREATE TABLE lawyer_articles (
     id uuid PRIMARY KEY,
     lawyer_id uuid REFERENCES lawyers,
     title text NOT NULL,
     content_html text NOT NULL,  -- WYSIWYG
     specialization text,          -- kategori
     status text CHECK (status IN ('draft','pending_review','published','rejected')),
     compliance_check_result jsonb, -- validateLawyerText sonucu
     reviewed_by uuid REFERENCES auth.users, -- admin
     published_at timestamptz,
     view_count int DEFAULT 0,
     created_at timestamptz DEFAULT now()
   );
  ```
2. **Lawyer panel**: `LawyerArticlesManager` bileşeni — makale yaz, taslak kaydet, yayına gönder.
3. **Otomatik filtre** (zorunlu): `validateLawyerText(title + content)` → "eski hakim/savcı, garanti, başarı oranı, müvekkil ismi, telefon, e-posta" yakalarsa **otomatik red**.
4. **Admin moderasyon**: `AdminArticleReviewPanel` (yeni) → manuel onay zorunlu (daha sıkı: filtre geçse bile admin okur).
5. **Public görünüm**:
  - `/hukuk-rehberi/:slug` sayfası (yeni).
  - Makalede avukat adı **küçük** gösterilir, "Yazar avukatla iletişim" butonu yoktur (yönlendirme yasağı). Sadece "Bu konuda destek için Avukat Dizini'ne göz atın" genel link.
6. **Memory güncelleme**: yeni `features/lawyer-articles-information-only-system`.

---

## ⚠️ Kritik Geçiş Riskleri ve Önlemleri


| Risk                                                                   | Önlem                                                                                                                                                 |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mevcut taksit planları %5+%5 ile hesaplanmış, geriye dönük tutarsızlık | Migration: `installment_payments` içindeki `grand_total` aynı kalır, `platform_fee_amount=0`, fark `lawyer_amount`'a eklenir → avukat lehine düzeltme |
| Iyzico mevcut akış müvekkil → platform → avukat şeklinde               | Iyzico Marketplace altyapısına geçiş (sub-merchant model) — ayrı teknik epic                                                                          |
| Avukatlar profilinde fiyat görünmediği için arama dönüşümü düşebilir   | "AAÜT minimumu" gösterilerek şeffaflık korunur; avukat "deneyim, baro sicili, dil" ile farklılaşır                                                    |
| Acil danışmanlık tutkunu kullanıcılar                                  | Baronun 175 nöbetçi avukat sistemine yönlendirilir (bu zaten yasal kanal)                                                                             |
| Faz 2 büyük (geri dönüşü zor)                                          | Önce **feature flag** (`PLATFORM_FEE_ENABLED=false`) ile staging'de test, sonra prod                                                                  |


---

## 📊 Önerilen Uygulama Sırası

1. **Faz 1** (1 sprint) — En düşük risk, yasal aciliyet en yüksek
2. **Faz 3** (1 sprint) — Acil CTA'lar; popup kaldırma hızlı
3. **Faz 4** (1 sprint) — UX/dil değişiklikleri
4. **Faz 5** (2 sprint) — Yeni özellik (makale sistemi + admin moderasyon)
5. **Faz 2** (3 sprint) — En karmaşık; Iyzico Marketplace, escrow yeniden mimarisi

---

## 🎯 Karar Vermem Gereken Noktalar

Onayınızla aşağıdaki tercihleri netleştirmek isterim:

1. **Faz 2 SaaS geçişi**: Hemen sıfırlayalım mı, yoksa **feature flag** + 30 günlük geçiş duyurusu mu yapalım?
2. **Faz 1 fiyat gizleme**: Avukat saatlik ücreti **tamamen gizli** mi, yoksa "AAÜT min" + avukatın koyduğu *"min ücret çarpanı"* (örn. 1.0x, 1.2x AAÜT) mu görünecek?
3. **Faz 3 acil hat**: `UrgentConsultation` modülü tamamen kaldırılsın mı, yoksa **"sadece kayıtlı müvekkili kendi avukatına acil bildirim"** olarak küçültülsün mü?
4. **Faz 5 makale sistemi**: Bu fazı şimdi planla, sonra uygula mı, yoksa **ayrı bir epic** olarak bir sonraki konuşmada mı detaylandırayım?

Bu yol haritasını onaylarsan, **Faz 1**'den başlayıp adım adım uygulayacağım. Her faz sonunda durup gözden geçirme şansı vereceğim.