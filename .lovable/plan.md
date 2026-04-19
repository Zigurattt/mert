## Anladığım

Gerekirse cok olmayacak sekilde faz lara böl ve o sekilde ksuursuz ve eksiksiz bir sekilde uygulanacak:

Üç senaryolu yeni "yasal kalkanlı" ücretlendirme mimarisi:

- Harika! Tüm stratejik kararlarını (AAÜT bazlı %5 peşin kâr, %5+%5 işlem payı, 999 TL Ekspres Danışmanlık ve Iyzico Otomatik EFT/FAST) birleştirerek, Lovable'ın bu "Para Makinesi"ni inşa etmesi için gerekli olan **nihai ve teknik düzenlemeyi** aşağıda hazırladım.
  Bu metin, platformun hem yasal güvenliğini (TBB Reklam Yasağı) hem de finansal kârlılığını maksimize edecek şekilde revize edilmiştir.
  ---
  # Hibrit Kâr Modeli ve Otomatik Finansal Altyapı
  ## 1. Merkezi Ücret Motoru Güncellemesi (Hibrit Model)
  `src/lib/marketplace/feeCalculator.ts` modülü ve DB fonksiyonları tamamen şu "Kâr Odaklı" modele çevrilecektir:
  - **Barem 1: Mikro Hizmetler (Sabit Pay):**
    - **Normal Danışmanlık (1 Saat):** Sabit **499 TL** Platform Payı.
    - **Ekspres Danışmanlık (30 dk'da bulma garantili / 1 saat görüşme):** Sabit **999 TL** Platform Payı.
    - **Dilekçe / İhtarname:** Sabit **599 TL** Platform Payı.
  - **Barem 2: Dava Dosyaları (%5 + %5 + AAÜT Peşin):**
    - Mevcut %6+%6+%2.5 modelini sil. Yeni model: **%5 Müvekkil Hizmet Bedeli (Eklenir) + %5 Avukat Yazılım Lisans Bedeli (Kesilir)**.
    - Minimum Platform Payı: İşlem başına **500 TL** (Düşük tutarlı işleri korumak için).
  ## 2. Senaryo A: AAÜT Bazlı Dava Talebi Açma Bedeli
  `CaseListingForm.tsx` ve backend akışına "Dosya Arşivleme ve Sistem Giriş Bedeli" entegre edilir:
  - **Hesaplama:** Seçilen uzmanlık alanının **AAÜT 2025-2026 alt sınırı × %5** (Örn: Asliye Hukuk 45.000 TL × %5 = **2.250 TL**).
  - **Lookup Table:** AAÜT PDF'indeki değerler (Sulh: 30k, Asliye: 45k, Ağır Ceza: 65k vb.) sisteme birer sabit değer olarak girilir.
  - **İade Garantisi:** "48 saat içinde hiçbir avukat teklif vermezse %100 otomatik iade" kuralı `pg_cron` veya Edge Function ile işletilir.
  - **Akış:** Ödeme tamamlanmadan talep `draft` statüsünde kalır; onaylanınca `active` olup avukatlara bildirim gider.
  ## 3. Senaryo C: 999 TL Ekspres Danışmanlık (Urgent/VIP)
  `UrgentConsultationCTA` bileşeni "30 Dakikada Avukat Garantisi" modeline yükseltilir:
  - **Fiyat:** Avukat Ücreti + 999 TL Sabit Platform Payı.
  - **Countdown:** Ödeme sonrası müvekkil ekranında **30 dakikalık geri sayım** başlar.
  - **Broadcasting:** Havuzdaki aktif avukatlara "Anlık İş" bildirimi gider. İlk kabul eden işi alır.
  - **Fail-Safe:** 30 dakikada eşleşme olmazsa sistem 999 TL dahil tüm ücreti anında iade eder.
  ---
  **Bu düzenlenmiş plan senin için uygun mu?** "Evet" dersen, Lovable'a bu karmaşık ama kârlı finansal motoru hemen inşa ettirmeye başlayabiliriz. Özellikle o "30 dakikalık geri sayım" ve "EFT referans kodu" ekranları platformun profesyonelliğini zirveye taşıyacak.

TBB diline tam uyum: hiçbir yerde "komisyon / aracılık" geçmez.

&nbsp;

- Bunlarda ivedilikle uygulansin:
  ## Iyzico Otomatik EFT/FAST ve Haftalık Payout (Zero-Touch)
  Emanet para riskini sıfırlayan ve nakit akışını yöneten altyapı:
  - **Dinamik EFT:** Müvekkil EFT seçtiğinde Iyzico'dan dönen **Referans Kodu** ve IBAN gösterilir.
  - **Webhook Otomasyonu:** `iyzico-webhook` Edge Function, referans koduyla eşleşen transferi yakaladığı an sistemi saniyeler içinde "Ödenmiş" (`paid`) statüsüne çeker. Manuel kontrole gerek kalmaz.
  - **Cuma Payouts:** Tüm hakedişler `pending_payouts` tablosunda birikir. Her Cuma, platform payları ve banka masrafları düşüldükten sonra kalan tutar avukat IBAN'larına otomatik transfer kuyruğuna alınır.
  ## TBB Uyumluluk ve Dil Filtresi
  Yönetmelik (9 Ağustos 2024) uyarınca "Teknik Kalkan" devreye alınır:
  - **Terminoloji:** Hiçbir UI veya faturada "Komisyon, Aracılık, Kâr Payı" geçmez.
  - **Yerine:** "Sistem İşletim Bedeli", "Dijital Arşivleme Hizmeti", "Yazılım Kullanım Lisans Bedeli" kullanılır.
  - **Filtre:** Avukat bio ve mesajlarında "En iyi, garanti, eski savcı, başarı oranı" gibi ifadeler hem frontend hem DB (Trigger) seviyesinde engellenir.
  - **Sıralama:** Avukatlar listelenirken "Günlük Deterministik Rotasyon" (Her gün rastgele ama adil sıra) uygulanır.
  ## Veritabanı ve Memory Güncellemesi
  - `mem://business-rules/marketplace-monetization-and-pricing-v2` oluşturulur.
  - Yeni tablolar: `case_listing_fees`, `pending_payouts`, `aaut_lookup_table`.
  - `mem://index.md` Core kuralları bu yeni modele göre revize edilir.

## Yapilacak Gereken Mimari Kararlar

Bu plan, mevcut `calculate_installment_fees` DB fonksiyonu, `feeCalculator.ts` modülü ve tüm taksit/ödeme akışlarını etkilediği için, devam etmeden önce 4 kritik karara ihtiyacım var:

### Merkezi Ücret Motoru Güncellemesi (Hibrit Model)

`src/lib/marketplace/feeCalculator.ts` modülü ve DB fonksiyonları tamamen şu "Kâr Odaklı" modele çevrilecektir:

- **Barem 1: Mikro Hizmetler (Sabit Pay):**
  - **Normal Danışmanlık (1 Saat):** Sabit **499 TL** Platform Payı.
  - **Ekspres Danışmanlık (30 dk'da bulma garantili / 1 saat görüşme):** Sabit **999 TL** Platform Payı.
  - **Dilekçe / İhtarname:** Sabit **599 TL** Platform Payı.
- **Barem 2: Dava Dosyaları (%5 + %5 + AAÜT Peşin):**
  - Mevcut %6+%6+%2.5 modelini sil. Yeni model: **%5 Müvekkil Hizmet Bedeli (Eklenir) + %5 Avukat Yazılım Lisans Bedeli (Kesilir)**.
  - Minimum Platform Payı: İşlem başına **500 TL** (Düşük tutarlı işleri korumak için).

## 2. Senaryo A: AAÜT Bazlı Dava Talebi Açma Bedeli

`CaseListingForm.tsx` ve backend akışına "Dosya Arşivleme ve Sistem Giriş Bedeli" entegre edilir:

- **Hesaplama:** Seçilen uzmanlık alanının **AAÜT 2025-2026 alt sınırı × %5** (Örn: Asliye Hukuk 45.000 TL × %5 = **2.250 TL**).
- **Lookup Table:** AAÜT PDF'indeki değerler (Sulh: 30k, Asliye: 45k, Ağır Ceza: 65k vb.) sisteme birer sabit değer olarak girilir.
- **İade Garantisi:** "48 saat içinde hiçbir avukat teklif vermezse %100 otomatik iade" kuralı `pg_cron` veya Edge Function ile işletilir.
- **Akış:** Ödeme tamamlanmadan talep `draft` statüsünde kalır; onaylanınca `active` olup avukatlara bildirim gider.

## 3. Senaryo C: 999 TL Ekspres Danışmanlık (Urgent/VIP)

`UrgentConsultationCTA` bileşeni "30 Dakikada Avukat Garantisi" modeline yükseltilir:

- **Fiyat:** Avukat Ücreti + 999 TL Sabit Platform Payı.
- **Countdown:** Ödeme sonrası müvekkil ekranında **30 dakikalık geri sayım** başlar.
- **Broadcasting:** Havuzdaki aktif avukatlara "Anlık İş" bildirimi gider. İlk kabul eden işi alır.
- **Fail-Safe:** 30 dakikada eşleşme olmazsa sistem 999 TL dahil tüm ücreti anında iade eder.

---

## Onaylama Sonrası Yapılacaklar (Yön Belli Olunca Detaylandıracağım)

### Plan iskeleti

**1. Merkezi ücret motoru güncellenir**

- `src/lib/marketplace/feeCalculator.ts` → 3 senaryolu `calculateProjectFees(baseAmount, type)` fonksiyonu
- Yeni etiketler: `SOFTWARE_FEE_LABEL`, `SYSTEM_OPERATION_LABEL`, `INFRASTRUCTURE_LABEL` — her yerde ortak kullanım
- DB'de `calculate_installment_fees` fonksiyonu seçilen modele göre güncellenir veya yanına `calculate_case_listing_opening_fee` ve `calculate_quick_consultation_fee` eklenir

**2. Senaryo A — Dava Talebi Açma Bedeli**

- `CaseListingForm.tsx` son adımına "Sistem Hizmet Bedeli" özet kartı:
  - Tahmini dosya değeri × %5
  - "Bu nedir?" açılır kutusu: "Dosyanızın incelenmesi, dijital arşivlenmesi, uygun avukat profillerine yönlendirilmesi için gereken sistem operasyon bedelidir. Bu, vekâlet ücretiniz değildir."
- Submit → İyzico checkout (yeni edge function: `case-listing-opening-fee-checkout`)
- Ödeme tamamlanmadan `case_listings` row'u `status='draft'` kalır; webhook tamamlanınca `status='active'` olur
- Yeni tablo: `case_listing_fees` (case_listing_id, amount, paid_at, iyzico_token)

**3. Senaryo B — Standart Hizmet (eğer 1A/1C seçilirse)**

- `feeCalculator.ts` ve DB fonksiyonu %5+%5 modeline çevrilir
- Tüm UI özet kartları (`PaymentFlowInfo`, `SessionPaymentModal`, `LawyerSubscriptionPanel`, payment plan) güncel oranları gösterir
- Memory: `mem://business-rules/financial-calculation-details` revize edilir

**4. Senaryo C — 499 TL Hızlı Danışmanlık**

- Yeni hizmet kartı: "30 Dakikalık Hızlı Danışmanlık"
- Avukat fiyatı + sabit 499 TL platform bedeli, müvekkile şeffaf gösterim
- `quick-consultation-checkout` edge function veya mevcut iyzico akışına `transaction_type='quick_consultation'` eklenir

**5. EFT haftalık toplu ödeme (eğer 3A seçilirse)**

- Yeni tablo: `lawyer_payout_batches` (lawyer_id, week_start, total_amount, status, transferred_at)
- pg_cron job: her Cuma 14:00 → o hafta `auto_release_date` geçmiş tüm tamamlanan işleri toplar, batch oluşturur
- Admin panelinde "Hakediş Onay" ekranı (tek tıkla toplu havale dekontu yükleme)

**6. TBB uyumlu dil filtresi**

- Tüm yeni UI metinlerinde "komisyon, aracılık, kâr" kelimeleri yasaklı; yerine onaylı etiket sözlüğü
- `mem://business-rules/marketplace-monetization-and-pricing` revize edilir

**7. Memory güncellemesi**

- `mem://business-rules/marketplace-monetization-and-pricing-v2` (yeni model)
- `mem://index.md` Core kuralı güncellenir

---

## Kapsam Dışı (Bu Tur Hariç)

- Teknopark Kurumlar Vergisi muafiyeti (operasyonel/hukuki, kod değil)
- Gerçek banka hesabı entegrasyonu (mevcut iyzico + manuel EFT akışı yeterli)
- Avukat haftalık hakediş PDF e-mail otomasyonu (sonraki turda)

---