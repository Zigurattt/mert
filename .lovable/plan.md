

## Anladığım

Kullanıcı, Türkiye'deki Avukatlık Reklam Yasağı Yönetmeliği ve TBB Meslek Kuralları çerçevesinde platformun terminolojisini ve sunumunu "iş portalı"ndan "SaaS / dijital ofis yazılımı" konumuna kaydırmak istiyor. Mevcut "ilan / başvuru / komisyon" dili yerine "danışmanlık talebi / dosya inceleme / yazılım hizmet bedeli" dili kurulacak.

## Etkilenecek Ana Alanlar (kod taraması sonucu)

**Terminoloji değişimi gereken yerler:**
- `CaseListings.tsx` — "Dava İlanları", "İlana Başvur", "Mesleki Bilgilendirme" metinleri
- `CaseListingsPage.tsx` — Sayfa başlığı ve grid metinleri
- `CaseListingHero.tsx` — Anasayfa hero ("Dava İlanı")
- `CaseListingForm.tsx` + `CreateCaseListing.tsx` — "Dava İlanı Oluştur"
- `CaseApplicationModal.tsx` — "Dava Başvurusu", "Önerilen Vekâlet Ücreti"
- `CaseApplications.tsx` — Müvekkil tarafındaki başvuru listesi
- `MyCaseListings.tsx`, `MyApplications.tsx` — Sayfa başlıkları
- `PricingSection.tsx` + `pricing.tsx` — Abonelik vurgusu (zaten yakın, ufak rötuş)
- `transactionFee.ts` — `PLATFORM_FEE_LABEL` zaten doğru ("Güvenli Ödeme ve Dijital Dosya Hizmet Bedeli"); UI'da gösterildiği yerler kontrol edilecek
- `Header.tsx` / nav — menü etiketleri

**Sıralama tarafsızlığı:**
- `LawyerSearch.tsx` ve arama/listeleme bileşenleri — premium / öne çıkarma rozetleri varsa kaldırılacak veya sadece "yazılım özelliği" rozetine dönüştürülecek

## Önerilen Terim Haritası

| Eski (Riskli) | Yeni (Güvenli) |
|---|---|
| Dava İlanı | Hukuki Danışmanlık Talebi |
| Dava İlanları | Danışmanlık Talepleri |
| İlan Oluştur | Danışmanlık Talebi Oluştur |
| İlana Başvur | Dosyayı İncele / Ön Değerlendirme Sun |
| Başvuru | Ön Değerlendirme |
| Müvekkil Bütçesi | Müvekkilin Öngördüğü Bütçe (kalır, ama "bağlayıcı değildir" vurgusu güçlendirilir) |
| Komisyon | Yazılım ve Güvenli Ödeme Hizmet Bedeli |
| Premium Avukat / Öne Çıkan | (kaldırılır — yalnızca yazılım özellikleri farklılaşır) |

## Plan

### 1. Terminoloji refaktörü (UI metinleri)
Aşağıdaki dosyalarda kullanıcıya görünen metinleri yeni terim haritasına göre güncelle. Veritabanı tablo/alan adları (`case_listings`, `case_applications`) **değişmez** — sadece UI etiketleri.

- `CaseListings.tsx`: başlıklar, alert metinleri, buton etiketleri ("İlana Başvur" → "Dosyayı İncele"), hash etiketi (`İLN-` → `TLP-`)
- `CaseListingsPage.tsx`, `CaseListingHero.tsx`, `CreateCaseListing.tsx`, `CaseListingForm.tsx`: tüm "ilan" → "danışmanlık talebi"
- `CaseApplicationModal.tsx`: "Dava Başvurusu Oluştur" → "Ön Değerlendirme Sun", "Önerilen Vekâlet Ücreti" (kalır, doğru), submit toast metinleri
- `CaseApplications.tsx`, `MyApplications.tsx`, `MyCaseListings.tsx`: liste başlıkları ve boş durum metinleri
- `Header.tsx` ve sidebar nav etiketleri (Lawyer/Client sidebar'larında "İlanlar" → "Talepler")

### 2. SaaS vurgulu yasal disclaimer bandı
`CaseListings.tsx` içindeki mevcut Alert'i, **TBB Reklam Yasağı + SaaS pozisyonu** vurgusuyla yeniden yaz:

> "avukatımdan.com bir hukuki yazılım ve dijital ofis platformudur; avukat–müvekkil arasında aracılık etmez. Bu alandaki danışmanlık talepleri, avukatın dosya inceleme ve mesleki değerlendirme yapması amacıyla görüntülenir. Vekâlet ilişkisi yalnızca taraflar arasında, Avukatlık Kanunu ve AAÜT çerçevesinde kurulur. Platform hiçbir avukatı öne çıkarmaz, sıralamada eşitlik esastır."

### 3. Sıralama tarafsızlığı denetimi
- `LawyerSearch.tsx` ve avukat kartlarında "Premium / Öne Çıkan / Sponsorlu" rozetleri varsa kaldır
- Varsa, premium kullanıcıların listede yukarı çıkmasını sağlayan sıralama mantığını **tarafsız sıralamaya** (alfabetik / puan / mesafe) çevir
- Premium farkı sadece "Yazılım özellikleri" (AI kullanımı, depolama, dosya sayısı) olarak kalır

### 4. Pricing sayfası rötuşu
`PricingSection.tsx` zaten doğru yönde ("Müvekkil ödemelerinden komisyon kesilmez — avukatın cebinden 1 kuruş çıkmaz"). Ufak ekleme:
- Açıklamaya: "Bu paketler bir yazılım abonelik bedelidir; iş getirme/aracılık ücreti değildir." satırı
- Plan özelliklerinden "Müvekkil buluşturma algoritmasında öncelik" satırını **kaldır** (sıralama tarafsızlık ilkesine aykırı)

### 5. Hizmet bedeli etiketinin tutarlılığı
`transactionFee.ts` içindeki `PLATFORM_FEE_LABEL` zaten doğru. UI'da komisyon/ücret gösterilen tüm yerlerde (`payment/`, `LawyerSubscriptionPanel.tsx`, faturalama metinleri) "komisyon" kelimesi geçiyorsa **"Yazılım ve Güvenli Ödeme Hizmet Bedeli"** olarak değiştir.

### 6. Memory güncellemesi
Yeni "professional positioning" kuralını kalıcı kural olarak `mem://legal/advertising-ban-saas-positioning` dosyasına yaz ve `mem://index.md` Core kısmına şu satırı ekle:
> Platform "SaaS / dijital ofis"tir, iş portalı değil. UI'da "ilan/başvuru/komisyon" yerine "danışmanlık talebi / ön değerlendirme / yazılım hizmet bedeli" dili kullanılır. Avukat sıralamasında ücretli öne çıkarma yasaktır.

## Kapsam Dışı (Şimdilik)
- Veritabanı tablo/alan yeniden adlandırma (gereksiz risk; sadece UI etiketleri değişir)
- "3 Tek Seferlik Hak" pazarlama kopyası — mevcut bir özellik değil, ileride pricing'e eklenirse "yazılım deneme hakkı" dili kullanılır
- Resmi fatura/sözleşme şablonları (Distance Sales Agreement, ToS) — ayrı bir hukuki revizyon turu gerektirir, bu turda sadece UI

