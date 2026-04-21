

## Avukat Abonelik Sistemi → İyzico 3DS Ödeme Akışı

İyzico bağlantısı (sandbox) doğrulandı. Şimdi avukat abonelik (Pro / Kurumsal) ödemelerini, `LawyerSubscriptionPanel`'deki "Pro Pakete Geç" butonunun gerçekten İyzico CheckoutForm + 3DS akışını başlatacak şekilde uçtan uca bağlayacağız. Müvekkil ödeme akışı (taksit, depozito, mikro hizmet, dava ilanı, urgent) zaten kurulu ve çalışır halde — bu plan **sadece avukat aboneliği** için yeni bir akış ekliyor; mevcut hiçbir akış bozulmayacak.

### Akış (Avukat bakış açısı)

```text
1. Avukat → "Avukat Paneli > Abonelik" sekmesi
2. "Pro Pakete Geç" butonuna basar (1.490 ₺ / ay)
   ↓
3. SubscriptionCheckoutDialog açılır:
   - Plan özeti (Pro / Kurumsal)
   - Aylık / Yıllık seçimi (yıllık %16 indirim)
   - Otomatik yenileme kutusu
   - Toplam ödeme + KDV bilgisi
   ↓
4. "Öde ve Aktive Et" → iyzico-subscription-checkout edge function
   ↓
5. Edge function:
   - subscription_invoices'a 'pending' kayıt açar
   - İyzico /checkoutform/initialize/auth/ecom (forceThreeDS:1)
   - HMAC imza, x-iyzi-rnd header
   ↓
6. Yeni sekmede İyzico ödeme sayfası → kart + 3DS SMS
   ↓
7. İyzico → callbackUrl'e POST (token)
   ↓
8. iyzico-subscription-callback:
   - Server-to-server retrieve (HMAC ile)
   - paymentStatus=SUCCESS + mdStatus=1 doğrula
   - Tutar uyuşmazlığı koruması (DB'deki amount ile karşılaştır)
   - subscription_invoices.status = 'paid', paid_at = now()
   - lawyer_subscriptions UPSERT (plan, status='active', expires_at = now() + 1 ay/yıl)
   - Notification: "✅ Profesyonel Pakete Geçtiniz"
   ↓
9. Frontend → /lawyer-dashboard?subscription=success → toast + panel yenilenir
   Hata durumunda → /lawyer-dashboard?subscription=failed → kırmızı toast + retry butonu
```

### Yapılacaklar

**1. Yeni Edge Function: `iyzico-subscription-checkout`**
- Auth: avukat JWT doğrula, `lawyers` tablosundan `lawyer_id` al
- Body: `{ plan_id: 'pro' | 'enterprise', billing_period: 'monthly' | 'yearly', auto_renew: boolean }`
- Server-side fiyat tablosu (client'tan asla fiyat kabul etme): pro=1490/14900, enterprise=4990/49900
- `subscription_invoices` insert (pending)
- İyzico CheckoutForm initialize (HMAC-SHA256, `forceThreeDS:1`, TR locale, kuruş cinsinden tutar)
- `is_sandbox` flag dön (frontend rozet için)
- `payment_page_url` veya `checkout_form_content` döndür

**2. Yeni Edge Function: `iyzico-subscription-callback`**
- İyzico'nun POST'ladığı `token` ile `/payment/iyzipos/checkoutform/auth/ecom/detail` çağrısı (server-to-server retrieve)
- HMAC imza doğrulaması
- `paymentStatus === "SUCCESS"` AND `mdStatus === 1` (3DS başarılı) kontrolü
- DB'deki `amount` ile İyzico'nun döndürdüğü `paidPrice` karşılaştırması (manipülasyon koruması)
- Idempotency: `iyzico_payment_id` zaten varsa skip (çift POST koruması)
- Başarılı: `subscription_invoices` update + `lawyer_subscriptions` upsert + notification
- Başarısız: `subscription_invoices.status='failed'`, `failure_reason` doldur
- HTML response ile avukatı `/lawyer-dashboard?subscription=success|failed` adresine yönlendir

**3. Yeni Frontend Komponent: `SubscriptionCheckoutDialog.tsx`**
- Plan özeti, aylık/yıllık toggle (yıllıkta %16 indirim rozeti)
- Otomatik yenileme switch
- Sandbox modda "Test Modu — Gerçek Ödeme Yapılmaz" rozeti
- Test kartı bilgisi: `5528 7900 0000 0008 / 12-30 / 123` (yalnızca sandbox'ta görünür)
- "Öde" butonu → `iyzico-subscription-checkout` çağrısı → `payment_page_url` yeni sekmede aç

**4. `LawyerSubscriptionPanel.tsx` güncellemesi**
- `handleUpgrade` artık dialog açar (mock invoice insert kaldırılacak)
- Dialog kapandıktan sonra polling: `subscription_invoices` son kayıt status değiştiyse panel yenilenir
- URL parametresi `?subscription=success` ile gelirse otomatik refresh + toast

**5. DB Migrasyonu (küçük)**
- `subscription_invoices`'a `billing_period TEXT`, `auto_renew BOOLEAN DEFAULT false`, `idempotency_key TEXT UNIQUE` kolonları ekle
- `lawyer_subscriptions`'a `auto_renew BOOLEAN DEFAULT false`, `last_invoice_id UUID` kolonları ekle

**6. Sandbox → Canlı geçiş**
- Tek değişiklik: Edge Function secret `IYZICO_BASE_URL`'i `https://api.iyzipay.com` yap, `IYZICO_API_KEY` + `IYZICO_SECRET_KEY` canlı anahtarlarla güncelle. Kod tarafında hiçbir değişiklik gerekmez. 

### Teknik Notlar

- HMAC-SHA256 imza formatı `apiKey + randomKey + payload` zaten kurulu olan `iyzico-initialize-checkout` ile aynı; aynı util fonksiyonu yeniden kullanılacak
- `forceThreeDS:1` ile 3DS akışı zorunlu — sandbox kart `5528790000000008` başarılı 3DS senaryosu, `4111111111111111` başarısız
- Otomatik yenileme şimdilik `auto_renew=true` olarak işaretlenecek; cron job ile aylık tetikleme **bu plan dışında** (Phase 2 olarak ileride eklenecek). İlk implementasyonda sadece tek seferlik ödeme + 1 aylık/yıllık aktivasyon var
- Kurumsal paket (4.990 ₺) > 5.000 ₺ değil, tek seferde tahsil edilebilir; yıllık (49.900 ₺) için İyzico'nun `enabledInstallments: [1,2,3,6,9,12]` opsiyonu açık olacak
- `is_sandbox` flag'i Edge Function yanıtında dönecek; frontend env değişkenine bağımlı olmayacak (mevcut payment modal'larıyla aynı pattern)
- TBB Reklam Yasağı uyumu: paket isimleri "Profesyonel Avukat / Kurumsal Büro" olarak korunacak; "en iyi", "lider" gibi ifadeler kullanılmayacak

### Dosyalar

- **Yeni**: `supabase/functions/iyzico-subscription-checkout/index.ts`
- **Yeni**: `supabase/functions/iyzico-subscription-callback/index.ts`
- **Yeni**: `src/components/SubscriptionCheckoutDialog.tsx`
- **Düzenlenecek**: `src/components/LawyerSubscriptionPanel.tsx` (handleUpgrade → dialog açar, URL param polling)
- **Yeni migrasyon**: `subscription_invoices` ve `lawyer_subscriptions` ek kolonlar

### Risk & Geri Alınabilirlik

- Mevcut müvekkil ödeme akışlarına (taksit, depozito, mikro hizmet, dava ilanı, urgent) **hiç dokunulmuyor**
- Yeni akış tamamen izole; bir hata durumunda sadece avukat abonelik geçişi etkilenir
- Sandbox'tan canlıya geçiş 3 secret değişikliği ile yapılır, kod deploy gerekmez

