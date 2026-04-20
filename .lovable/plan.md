

## Iyzico Sandbox API + 3DS Entegrasyonu (Gerçek API Bağlantısı)

### Mevcut Durum
Projede zaten Iyzico HMAC-SHA256 imzalama, `forceThreeDS: 1` ile CheckoutForm başlatma, callback ile sunucu-tarafı sonuç doğrulama, idempotency lock ve tutar-uyuşmazlığı koruması var. Ancak:
- API anahtarları **belirsiz isimle** (`CLIENT_ID`, `CLIENT_SECRET`) kayıtlı — Iyzico anahtarlarıyla karışıyor
- `IYZICO_BASE_URL` ortam değişkeni yok → her zaman sandbox'a düşüyor (fallback)
- Sandbox/production geçişi belirsiz
- 3DS ödeme akışı uçtan uca test edilmemiş

### Yapılacaklar

**1. Secret'ları Iyzico için netleştir**
Üç yeni Edge Function secret'ı isteyeceğim:
- `IYZICO_API_KEY` → Sandbox API anahtarı (sizin verdiğiniz)
- `IYZICO_SECRET_KEY` → Sandbox Secret anahtarı (sizin verdiğiniz)
- `IYZICO_BASE_URL` → `https://sandbox-api.iyzipay.com` (sandbox) veya `https://api.iyzipay.com` (canlı)

Tüm Edge Function'lardaki `Deno.env.get("CLIENT_ID")` → `IYZICO_API_KEY`, `CLIENT_SECRET` → `IYZICO_SECRET_KEY` olarak değiştirilecek (5 dosya: `iyzico-initialize-checkout`, `iyzico-payment-callback`, `iyzico-checkout`, `iyzico-eft-init`, `iyzico-eft-webhook`, `consultation-deposit-checkout`, `urgent-consultation-checkout`, `case-listing-opening-fee-checkout`, `quick-payment-checkout`, `micro-service-checkout`).

**2. CheckoutForm + 3DS akışını sağlamlaştır**
- `forceThreeDS: 1` zaten var → onaylandı
- `callbackUrl` her function'da Supabase Edge Function URL'i → onaylandı
- Iyzico'ya gönderilen `buyer.ip` artık `x-forwarded-for` zincirinin **ilk** IP'sini alacak (cloudflare/proxy uyumlu)
- TC kimlik no (`identityNumber`) sandbox için `74300864791` (Iyzico test TC) olarak set edilecek; canlıda KYC'den alınacak yorumla işaretli
- Sandbox test kartları için kullanıcıya kısa not: `5528790000000008 / 12-30 / 123` (3DS başarılı senaryo)

**3. Yeni Edge Function: `iyzico-test-connection`**
Iyzico API'ye basit bir `installment-info` isteği yapıp cevabı dönecek. Admin panelinden "Iyzico bağlantısını test et" butonuyla çağrılacak; secret'ların doğru girildiğini ve sandbox/canlı modu doğrular.

**4. Frontend: Sandbox/Canlı modu rozet**
`SessionPaymentModal`, `ClientPaymentPlanView`, `ConsultationDepositCard` ve `MicroServiceCheckoutDialog` üzerine `IYZICO_BASE_URL` sandbox ise küçük bir **"Test Modu — Gerçek Ödeme Yapılmaz"** rozeti eklenecek (env var üzerinden değil, Edge Function yanıtındaki `is_sandbox: true` flag'i ile).

**5. 3DS Akış Doğrulaması**
- `iyzico-payment-callback` zaten `paymentStatus === "SUCCESS"` ve `mdStatus === 1` (3DS onayı) kontrolü içeriyor → onaylanacak ve eksikse eklenecek
- Başarısız 3DS senaryosunda audit log ve müvekkile bildirim akışı netleştirilecek

**6. Admin Paneli — Iyzico Test Sekmesi**
`AdminDashboard`'a yeni bir **"Iyzico Bağlantı Testi"** kartı:
- "Bağlantıyı Test Et" butonu → `iyzico-test-connection` çağırır
- Sonuç: ✅ Bağlandı (sandbox/canlı) / ❌ Hata mesajı
- Sandbox test kartları listesi (başarılı, başarısız, 3DS, yetersiz bakiye)

### Akış (Müvekkil bakış açısı)

```text
1. Müvekkil "Öde" butonuna basar (örn. ConsultationDepositCard)
   ↓
2. Frontend → consultation-deposit-checkout edge function
   ↓
3. Edge function → Iyzico /checkoutform/initialize/auth/ecom (HMAC + forceThreeDS:1)
   ↓
4. Iyzico → checkoutFormContent (HTML) döner
   ↓
5. Frontend → yeni pencerede checkout form'u açar
   ↓
6. Müvekkil kart bilgisi girer → 3DS SMS doğrulaması
   ↓
7. Iyzico → callbackUrl'e POST (token ile)
   ↓
8. iyzico-payment-callback → server-to-server retrieve → tutar doğrula → DB güncelle → bildirim
```

### Teknik Notlar
- Secret isimleri değiştirilirken tüm Edge Function'larda **eski isimler fallback olarak kalacak** (`Deno.env.get("IYZICO_API_KEY") ?? Deno.env.get("CLIENT_ID")`) → kesintisiz geçiş
- Sandbox base URL: `https://sandbox-api.iyzipay.com`, canlı: `https://api.iyzipay.com`
- 3DS test senaryoları için Iyzico'nun resmi test kart listesi kullanılacak
- MCP server kurulumu (`claude mcp add iyzico ...`) sadece Claude Desktop için geliştirici dokümantasyon erişimi sağlar — runtime entegrasyon REST API üzerinden yapılır, MCP ile değil

### Dosyalar
- **Düzenlenecek**: 10 Edge Function (secret isim güncellemesi + `is_sandbox` flag dönüşü)
- **Yeni**: `supabase/functions/iyzico-test-connection/index.ts`
- **Yeni**: `src/components/admin/IyzicoConnectionTest.tsx`
- **Düzenlenecek**: `src/pages/AdminDashboard.tsx` (yeni kart eklenecek)
- **Düzenlenecek**: 4 ödeme modal'ı (sandbox rozet)

### Sizden İstenecek (Onay Sonrası)
Üç secret'ı eklemenizi isteyeceğim:
1. `IYZICO_API_KEY` — Iyzico Sandbox panelden aldığınız API Key
2. `IYZICO_SECRET_KEY` — Iyzico Sandbox panelden aldığınız Secret Key
3. `IYZICO_BASE_URL` — `https://sandbox-api.iyzipay.com`

