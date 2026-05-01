
# Faz 6: "İş Arama / İş Getirme" Yasağına Tam Uyum

## Sorun

Bugün sistem şöyle işliyor:
1. Müvekkil `/dava-ilani-olustur` ile bir vaka **ilanı** açıyor.
2. İlan, `case_listings` tablosunda **tüm avukatlara açık genel havuza** düşüyor (`/dava-ilanlari` sayfası).
3. Avukatlar bu havuzu görüp `case_applications` üzerinden **başvuru / teklif** veriyor.
4. Müvekkil gelen "başvuruları" `/basvurularim` ekranında karşılaştırıp seçim yapıyor.

Bu akış TBB Reklam Yasağı Yönetmeliği'nin (09.08.2024) `7/e` ve "iş arama / iş getirme" hükümleri açısından **doğrudan ihlal** sayılıyor: ihale/pazarlık ortamı yaratıyor, avukat "başvuran" konumuna düşüyor, platform "aracı" konumuna geçiyor.

## Hedef Model: "Müvekkil Seçer, Avukat Kabul Eder"

```text
[Müvekkil]                                        [Avukat]
   │                                                  │
   ├─ Vaka detaylarını girer (özel, havuza düşmez) ──►│  (görmez)
   │                                                  │
   ├─ Rehber → Alfabetik avukat listesi (filtre OK)   │
   │                                                  │
   ├─ Seçtiği avukata "Strateji Görüşmesi Talebi" ───►│  (gelen kutusu)
   │                                                  │
   │◄────────── Avukat: KABUL / RET / KOTA ───────────┤
   │                                                  │
   └─ Kabul → randevu + ön görüşme (mevcut akış)      │
```

## Yapılacaklar

### 1. Avukat tarafından "iş havuzunu" tamamen kaldır
- **Sil**: `/dava-ilanlari` route ve `CaseListingsPage`, `CaseListings.tsx`, `CaseListingHero.tsx`, `CaseApplicationModal.tsx`, `CaseApplications.tsx`, `MyApplications.tsx`, `/basvurularim` route.
- `LawyerSidebar` ve `LawyerDashboard`'tan "Vaka Havuzu / İlanlar / Başvurularım" linklerini kaldır.
- `case_listings` tablosundaki RLS politikalarını sıkılaştır: avukatlar **hiçbir şartta** başka müvekkilin `case_listings` satırını okuyamaz (sadece kendi `assigned_lawyer_id`'si eşleşen ve müvekkil tarafından **aday gösterilmiş** kayıtları görür).
- `case_applications` tablosunu **deprecate** et: yeni satır INSERT engelleyen RLS + UI'dan tüm referansları sök. Eski veriyi korumak için tabloyu silmiyoruz, sadece yazma kapatılıyor.

### 2. Müvekkil tarafında akışı yeniden tasarla
- `/musvekkil-dava-talebi` (ClientNewCaseListing) artık **iki adımlı** olur:
  1. **Adım 1 — Vaka Bilgisi**: Mevcut `CaseListingForm` (başlık, açıklama, uzmanlık, ClientQuestionsForm). `case_listings.status = 'draft'` olarak kaydedilir, **havuza açılmaz**, görünürlük yalnızca müvekkil + sonradan seçilen avukat.
  2. **Adım 2 — Avukat Seç**: Vakadaki uzmanlık + (varsa) konum filtresine göre `/rehber` mantığıyla **alfabetik** avukat listesi gösterilir. Müvekkil **tek bir avukat** seçer ve "Strateji Görüşmesi Talebi Gönder" butonuna basar.
- "Bütçe" alanını client-facing UI'dan kaldır (pazarlık imasını yok etmek için). Backend'de tutulabilir ama avukat asla görmez; ücret yalnızca AAÜT + avukatın kendi `lawyer_services` fiyatından hesaplanır.

### 3. Yeni veri modeli: `consultation_requests`
Yeni tablo (case_applications'ın yerine geçecek):

```text
consultation_requests
├─ id              uuid pk
├─ case_listing_id uuid → case_listings (müvekkilin oluşturduğu, status='draft')
├─ client_id       uuid
├─ lawyer_id       uuid               ← müvekkilin seçtiği TEK avukat
├─ status          text               ← 'pending' | 'accepted' | 'declined' | 'expired'
├─ client_message  text               ← müvekkil → avukat kısa not (opsiyonel)
├─ lawyer_response text               ← avukat kabul/red açıklaması
├─ created_at, responded_at, expires_at (72 saat)
└─ unique(case_listing_id, lawyer_id) ← aynı vaka için aynı avukata tek talep
```

RLS:
- INSERT: yalnızca `client_id = auth.uid()`.
- SELECT: müvekkil kendi taleplerini; avukat `lawyer_id` eşleşen talepleri.
- UPDATE (status): yalnızca `lawyer_id` sahibi avukat (accepted/declined).
- Avukat reddederse müvekkil **başka bir avukata** yeni talep gönderebilir; aynı vaka için **aynı anda** sadece bir `pending` talep olabilir (kısmi unique index).

### 4. Avukat panelinde "Gelen Talepler" sekmesi
- `LawyerDashboard` içine **Gelen Strateji Görüşmesi Talepleri** widget'ı (mevcut "Action Alerts" benzeri).
- Yeni sayfa: `/avukat-gelen-talepler` → talep kartları (müvekkil adı, vaka özeti, uzmanlık), tek butonla **Kabul Et / Reddet**. Reddetme aylık kotaya (mevcut `lawyer-monthly-rejection-quota` kuralı) sayılır.
- Kabul edilince mevcut "ön görüşme / appointment" akışı tetiklenir (zaten var: `consultation-deposit-checkout`, `appointment-system-comprehensive`).

### 5. Müvekkil panelinde "Taleplerim" sekmesi
- `/basvurularim` yerine `/stratejik-gorusmelerim` (zaten var, içerik güncellenecek): müvekkil kendi gönderdiği talepleri ve durumlarını görür ("Yanıt bekleniyor", "Kabul edildi → randevu", "Reddedildi → başka avukat seç").
- Reddedildiğinde tek tıkla aynı vaka için alfabetik listeden **başka bir avukat seçme** akışı.

### 6. Dil ve etiketler (KRITIK)
LanguageContext (TR/EN/DE/FR) içinde aşağıdaki kelimeleri **hiçbir client-facing yerde kullanma**, hepsini değiştir:
- "ilan" → "vaka kaydı / dosya"
- "başvuru / başvuran avukat" → "strateji görüşmesi talebi / kabul eden avukat"
- "teklif / pazarlık / bütçe" → kaldır; yerine "AAÜT temelli tahmini ücret aralığı"
- "havuz / aday avukatlar" → "rehberden seçtiğiniz avukat"
- Sayfa başlıkları: "Dava İlanı Oluştur" → "Vaka Kaydı Oluştur ve Avukat Seç".

### 7. SEO / Reklam yasağı kalkanı
- `index.html` ve route metaları: avukat ismi/uzmanlık içeren meta keywords'leri kaldır. Yalnızca **bilgi içerikli** sayfa başlıkları kalır (mevcut `LegalLiteracy` modeli).
- `/rehber/:slug` zaten standart şablon (mem://legal/lawyer-guide-profile-page). Doğrulandı, değişiklik yok.
- `robots.txt`: avukat profil sayfaları `Allow`, fakat sitemap'e **alfabetik** eklensin; "öne çıkar" işareti yok.

### 8. Veri taşıma (migration)
- Mevcut `case_listings` satırları için varsayılan `visibility = 'private'` kolonu eklenir; eski veri otomatik private olur.
- Mevcut `case_applications` satırları okunabilir (geçmiş referans), fakat `INSERT/UPDATE` RLS ile bloklanır. UI'da artık gösterilmez.

## Teknik Detaylar (geliştirici için)

### Migration özeti
```sql
-- 1) case_listings: visibility kolonu + RLS sıkılaştırma
ALTER TABLE case_listings
  ADD COLUMN visibility text NOT NULL DEFAULT 'private',
  ADD COLUMN selected_lawyer_id uuid REFERENCES lawyers(id);
-- "active/public" havuzunu kapat:
UPDATE case_listings SET visibility = 'private', status = 'draft'
  WHERE status = 'active';
-- RLS: avukat sadece selected_lawyer_id = auth lawyer ise SELECT

-- 2) case_applications: yazma kilidi
DROP POLICY IF EXISTS "lawyers_insert_applications" ON case_applications;
CREATE POLICY "deprecated_no_insert" ON case_applications
  FOR INSERT WITH CHECK (false);

-- 3) consultation_requests yeni tablo + RLS + 72h expiry trigger
-- 4) unique partial index: (case_listing_id) WHERE status='pending'
```

### Dosya etkisi (yaklaşık)
- **Silinecek**: `CaseListings.tsx`, `CaseListingHero.tsx`, `CaseApplicationModal.tsx`, `CaseApplications.tsx`, `MyApplications.tsx`, `CaseListingsPage.tsx`, `CreateCaseListing.tsx` (public), route'lar.
- **Yeniden yazılacak**: `ClientNewCaseListing.tsx` (2 adımlı wizard), `ClientStrategySessions.tsx` (talep listesi), `LawyerDashboard.tsx` (Gelen Talepler widget'ı), `LawyerSidebar.tsx`/`ClientSidebar.tsx` menü temizliği.
- **Yeni**: `LawyerIncomingRequests.tsx`, `ClientLawyerPickerStep.tsx`, hook `useConsultationRequests.ts`, edge function `consultation-request-respond` (ret/kabul + bildirim + mevcut quota & bildirim entegrasyonu).
- **Güncellenecek**: `LanguageContext.tsx` (4 dil, tüm "ilan/başvuru" kelimeleri), `App.tsx` route tablosu, `Header`/`Footer` linkleri.

### Bildirimler
- Müvekkil → Avukat talep: Resend (kilitli mail) + in-app notification.
- Avukat yanıtı → Müvekkil: in-app + email.
- 72 saat içinde yanıt yoksa `pg_cron` ile `status='expired'`, müvekkile "başka avukat seçin" bildirimi.

### Memory güncellenecek
- Core'a satır: "Avukatlar vaka havuzu görmez. Müvekkil rehberden alfabetik tek avukat seçip Strateji Görüşmesi Talebi gönderir; avukat sadece Kabul/Ret yapar. 'İlan/başvuru/havuz/teklif' kelimeleri yasak."
- Yeni memory dosyası: `mem://legal/no-lawyer-bidding-pull-only-model`.
- Eski `case-applications-display-logic` memory dosyası "DEPRECATED" işaretiyle güncellenir.

## Onayınıza Sunulanlar
1. `case_listings` tablosundaki **mevcut tüm aktif ilanlar** otomatik `private/draft` yapılacak (avukatlar artık göremeyecek). Onay?
2. Eski `case_applications` verisi **silinmeyecek** ama yeni başvuru alınmayacak. Tamam mı?
3. "Bütçe" alanı tamamen kaldırılsın mı, yoksa sadece avukatın görmediği iç metadata olarak kalsın mı?
