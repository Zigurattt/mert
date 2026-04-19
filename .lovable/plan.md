

## Amaç
TBB Reklam Yasağı Yönetmeliği (9 Ağustos 2024 güncel) için 7 maddelik "Teknik Kalkan" katmanını platforma entegre et. Hedef: avukatın kendi rızasıyla bile yasağı ihlal edememesi.

## Strateji
Tek bir merkezi "uyumluluk modülü" oluştur, her yerden çağır:
- `src/lib/compliance/advertisingBan.ts` → yasaklı kelime listesi + `validateLawyerText(text)` fonksiyonu (boolean + uyarı mesajı + temizlenmiş öneri)
- `src/lib/compliance/forbiddenTitles.ts` → "Eski Savcı, Emekli Hakim, Eski Noter, Eski Milletvekili, Eski Bakan, Eski Müfettiş…" gibi yasaklı unvan regex'leri
- `src/lib/compliance/marketingClaims.ts` → "en iyi, garanti, %100, kazandırırım, başarılı, davayı kazandık, ödüllü, lider, uzman" iddiaları

## Plan

### 1. Profil & Biyografi Filtreleri (Madde 5, 6, 7)
**`LawyerProfileForm.tsx`** — `bio` Textarea'ya:
- onChange içinde `validateLawyerText(text)` çağrısı; yasaklı ifade bulunursa kırmızı uyarı + Save butonu disable.
- Karakter limiti 500.
- Üstüne kalıcı bilgilendirme paneli: "Reklam Yasağı uyarınca; geçmiş kamu görevleri (savcı/hakim/noter/milletvekili), referanslar, müvekkil isimleri, başarı oranları ve 'en iyi/garanti' türü ifadeler yazılamaz."
- "Ad Soyad" inputuna da aynı filtre — "Av. Eski Savcı X" gibi girişleri engelle.

**Yeni server-side koruma:** `lawyers` tablosuna `INSERT/UPDATE` öncesi tetiklenen bir Postgres trigger fonksiyonu (`validate_lawyer_profile_compliance`) ekle. `bio`, `name` alanlarında yasaklı pattern bulursa `RAISE EXCEPTION`. Client filtresi atlatılsa bile DB seviyesinde reddedilir.

### 2. "Referanslar / Başarı Oranı" Bölümlerinin Kaldırılması (Madde 7/d)
- `CaseAnalytics.tsx` (satır 152-156): "Başarı Oranı" KPI bloğunu **avukatın kendi iç dashboard'undan dahi kaldır** veya sadece "Tamamlanma Oranı (operasyonel metrik — müvekkile gösterilmez)" etiketine çevir ve `data-private` işaretle.
- `lawyer-scheduling-card.tsx` (satır 312) & `LawyerSearch.tsx` Lawyer kartı: `{lawyer.completed_cases} tamamlanan dava` ibaresini **public görünümlerden kaldır**. (DB kolonu kalır, sadece UI'da gösterilmez.)
- Profilde "Referanslar / Birlikte Çalıştığım Kurumlar / Müvekkillerim" bölümü zaten yok — kalıcı kural olarak memory'e eklenecek.

### 3. Sıralama Tarafsızlığı (Madde 7/e)
**`LawyerSearch.tsx` `filterLawyers`/sonuç sıralaması:**
- Mevcut sıra (DB default) yerine her sayfa yüklemesinde **deterministik günlük rotasyon** uygula: `Array.sort` seed = `dayOfYear + lawyer.id` hash. Aynı gün içinde tutarlı, gün değiştiğinde herkes adil rotasyonla farklı sıraya gelir.
- Kullanıcı sıralamayı sadece **tarafsız kriterlerle** değiştirebilir: "Ad (A→Z)", "Konuma Yakınlık", "Rastgele". `price` veya `rating` ile sıralama seçeneği UI'dan kaldırılır.
- `LawyerSubscriptionPanel.tsx` (satır 56) ve `PricingPlans.tsx` (satır 46): **"Müvekkil buluşturma algoritmasında öncelik / Öncelikli müvekkil buluşturma"** maddelerini sil → yerine "Gelişmiş AI özetleme & sınırsız dosya alanı" gibi salt yazılım özelliği koy.
- Profillerde "Premium / Featured / Sponsorlu / Öne Çıkan" rozeti hiçbir yerde gösterilmez (zaten yok, kalıcı kural).

### 4. "Davamı Kazandım" / Başarı İstatistikleri (Madde 7/c)
- Tüm "completed_cases", "kazandığı dava", "başarı oranı" metriklerini **public lawyer profile / search / kartlarından** kaldır.
- Avukatın kendi iç panelinde (yalnızca kendisinin gördüğü) "operasyonel iş yükü göstergesi" olarak kalabilir; etiket "Tamamlanan İş Sayısı (özel — paylaşılamaz)" olur ve `🔒` ikonu ile işaretlenir.

### 5. Mesajlaşma & Başvuru Filtresi (Madde 7/c, 11)
- `CaseApplicationModal` zaten serbest metin kaldırıldı ✓
- `SecureMessaging` ve `LawyerMessagesPanel` send fonksiyonlarına `validateLawyerText` filtresi: avukat müvekkile "garanti ediyorum, kazanırız, %100 sonuç" yazarsa **gönderim engellenir**, uyarı gösterilir.
- `demoDataGenerator.ts` satır 408: "en iyi sonucu alacağımdan eminim. Benzer davaları başarıyla sonuçlandırdım" demo metnini nötr versiyonla değiştir (demo veri bile yasağı modellemesin).

### 6. Pazarlama Sayfaları (Madde 11 — üçüncü kişi reklamı)
- `PlatformShowcase.tsx` satır 1529: "Başarıyla sonuçlandı" demo metnini "Süreç tamamlandı" yap.
- `Home / AboutSection / Footer` içindeki avukat-bireyi öne çıkaran ifadeler taranır; varsa "platform/yazılım" odaklı dile çevrilir.
- Hiçbir avukatın adı/fotoğrafı pazarlama hero/testimonial olarak kullanılmaz (kalıcı kural).

### 7. Görsel Sadelik (Madde 5)
- Avukat kartlarında glow / gradient ring / "verified shimmer" gibi **dikkat çeken efektleri** sadeleştir (sadece TBB doğrulama rozeti + nötr çerçeve kalır).
- `SaveLawyerButton`, "Kalp/Favori" işareti müvekkil tarafında kalabilir (KVKK uyumlu kişisel liste); avukat profilinde "kaç kez kaydedildim" gibi sosyal kanıt **gösterilmez**.

### 8. Kullanıcı Sözleşmesine Madde Ekleme
**`TermsOfService.tsx`** içine yeni madde:
> "Kullanıcı (Avukat), platforma yüklediği tüm metinlerin TBB Meslek Kuralları ve Reklam Yasağı Yönetmeliği'ne uygun olduğunu kabul eder. Platform, otomatik filtrelerle yasak ifadeleri engelleme hakkına sahiptir; bu filtreler avukatın disiplin sorumluluğunu ortadan kaldırmaz."

### 9. Memory Güncellemesi
`mem://legal/tbb-advertising-ban-technical-shield` adlı yeni bellek dosyası oluştur, 7 maddenin teknik karşılığını listele. `mem://index.md` Core kısmına ekle:
> Avukat profil/mesaj alanlarında yasaklı ifade filtresi (Eski Savcı/Hakim, referans, garanti, en iyi, başarı oranı) hem client hem DB seviyesinde uygulanır. Sıralama tarafsızdır (günlük rotasyon / alfabetik / mesafe). Public UI'da `completed_cases` gösterilmez.

## Teknik Detay (Compliance Modülü)

```ts
// src/lib/compliance/advertisingBan.ts
export const FORBIDDEN_TITLES = [
  /eski\s+(c\.?\s*)?savcı/i, /emekli\s+hakim/i, /eski\s+noter/i,
  /eski\s+milletvekili/i, /eski\s+bakan/i, /eski\s+müfettiş/i,
  /eski\s+kaymakam/i, /emekli\s+yarg[ıi][çc]/i,
];
export const FORBIDDEN_CLAIMS = [
  /\ben\s+iyi\b/i, /garanti(li)?/i, /%\s*100\s+(başarı|kazan)/i,
  /kazan(ır|dırırım|dık)/i, /davayı\s+kazand/i, /ödüllü/i, /lider\s+avukat/i,
  /referans/i, /başarı\s+oran/i, /şampiyon/i,
];
export function validateLawyerText(text: string): { ok: boolean; reason?: string } { ... }
```

## Kapsam Dışı
- DB kolonu `completed_cases` silinmez (analitik/iç kullanım için kalır, sadece public UI gizlenir).
- Blog yazılarındaki edebî "başarı/en iyi" kullanımları (bunlar makale içeriği, avukat reklamı değil) — sadece avukat üretimi içerikler filtrelenir.

