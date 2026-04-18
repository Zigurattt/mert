
# Müvekkil 360° → "Huzur Paneli" Yükseltmesi

Türk avukatların gerçek dertlerine (telefon trafiği, ödeme tahsili, çakışan duruşmalar, kayıp belgeler) odaklanan, sayfa içinden çıkmadan iş bitiren bir komut merkezi.

## 1) Sayfanın En Üstüne "Hızlı Aksiyon Barı" (sticky)

Header altında yeni `QuickActionBar` bileşeni — 4 büyük buton:

- **📱 Durum Raporu Gönder** → Aktif `case_file_steps`'ten son tamamlanan/aktif aşamayı okur, hazır şablonla WhatsApp/SMS/E-posta seçtirip tek tıkla gönderir. (E-posta = mevcut Resend, WhatsApp = `wa.me/<phone>?text=...` deep link, SMS = `sms:` deep link — Twilio gerekmez, ücretsiz çözüm.)
- **💳 Hızlı Ödeme Linki Oluştur** → Popup: tutar + açıklama gir → mevcut `iyzico-initialize-checkout` ile link üretir → otomatik WhatsApp/SMS/Mail gönderir + panoya kopyalar.
- **📎 UYAP Belgesi Ekle** → Drag & drop dropzone → `case-file-documents` bucket'ına yükler, ilgili dava dosyasına bağlar.
- **🔔 Nazikçe Hatırlat** → Geciken taksit varsa görünür; yumuşak dilli ödeme hatırlatması gönderir.

## 2) Finansal Şeffaflık Kartı (Aylık Grafiğin Üstüne)

3 satırlık kompakt tablo: **Tahsil Edilen / Geciken / Gelecek Ödeme** — her satırda renk göstergesi, tutar ve aksiyon butonu (Makbuz Kes, Nazikçe Hatırlat, Vade Görüntüle). Geciken varsa kırmızı pulse animasyonu.

## 3) Duruşma Çakışma Uyarısı

`HearingDateModal` içinde tarih+saat seçildiğinde: aynı avukatın `client_hearings` tablosundaki diğer müvekkillerinin duruşmaları kontrol edilir. ±2 saat çakışma varsa kırmızı uyarı: *"Dikkat: Aynı saatte [Müvekkil X] için [Mahkeme] duruşmanız var."*

## 4) "Hizmet Süresi" Sayacı

Her dava dosyası kartının başlığında: `created_at`'ten itibaren geçen gün sayısı — "Bu dava **432 gündür** devam ediyor" — müvekkile gecikmenin sistemden kaynaklandığını anlatan görsel ifade.

## 5) Vekaletname Bitiş Uyarısı

Yeni alan: `lawyer_case_files.power_of_attorney_expires_at` (nullable date). 30 gün kala dava dosyası kartında ve "Yapılacaklar" bloğunda kırmızı uyarı.

## 6) AI "Dosya Özetleyici" Widget (Sağ Üst)

Her dava dosyası açıkken sağ üstte küçük "✨ AI Özet" butonu. Tıklayınca `lovable-ai-summary` adında yeni edge function (Lovable AI Gateway, `google/gemini-3-flash-preview`) — dosya başlığı + tip + adımlar + notlar + paylaşılan belge isimlerini özetler: *"Tapu iptal davası, davacı X iddiasında, kritik tarih 22 Nisan."*

## 7) Hata Düzeltmesi

Mevcut `goToAvailability` çağrısında `switchTab` event dispatch ediliyor ama biz zaten Müvekkil 360 içindeyiz — randevu modali açılmıyorsa client-360'ta kalmasını sağlayacak şekilde behavior güncellenir (canlı modda da modal aç).

---

## Backend Değişiklikleri

**Yeni migration:**
- `lawyer_case_files` → `power_of_attorney_expires_at TIMESTAMPTZ` kolonu eklenir
- `lawyer_client_quick_messages` log tablosu (gönderilen WhatsApp/SMS şablonlarını izlemek için, opsiyonel)

**Yeni edge function:**
- `lovable-ai-summary` → Lovable AI ile dosya özeti üretir (LOVABLE_API_KEY zaten var)

**Mevcut altyapı kullanılacak (yeni secret yok):**
- WhatsApp: `wa.me` deep link (Twilio gerekmez)
- SMS: `sms:` URI scheme
- E-posta: mevcut `send-email-notification` (Resend)
- Ödeme linki: mevcut `iyzico-initialize-checkout`

---

## Yeni / Düzenlenecek Dosyalar

**Yeni:**
- `src/components/lawyer-clients/QuickActionBar.tsx` — 4 hızlı aksiyon butonu
- `src/components/lawyer-clients/QuickStatusReportModal.tsx` — WhatsApp/SMS/Mail seçici + şablon önizleme
- `src/components/lawyer-clients/QuickPaymentLinkModal.tsx` — Tutar girip iyzico linki üretir
- `src/components/lawyer-clients/QuickDocumentDropzone.tsx` — UYAP belge yükleme dropzone
- `src/components/lawyer-clients/FinancialTransparencyCard.tsx` — 3 satırlık tahsil/gecikme/gelecek tablosu
- `src/components/lawyer-clients/CaseDurationBadge.tsx` — "X gündür devam ediyor"
- `src/components/lawyer-clients/AISummaryButton.tsx` — Dava özeti çağıran buton
- `supabase/functions/lovable-ai-summary/index.ts` — AI özetleme edge function

**Düzenlenecek:**
- `src/components/lawyer-clients/ClientFullDetailView.tsx` — QuickActionBar ekle, FinancialTransparencyCard ekle, dosya kartlarına süre + AI özet butonu ekle
- `src/components/lawyer-clients/HearingDateModal.tsx` — çakışma kontrolü ekle
- `src/hooks/useClientFullDetails.ts` — `power_of_attorney_expires_at` ve diğer avukat duruşmaları çek
- `supabase/migrations/` — yeni kolon

---

## Türk Avukat İçin Net Faydalar

| Özellik | Çözdüğü Sorun |
|---|---|
| Tek tık WhatsApp Raporu | "Dosyam ne oldu?" sorusunu önler |
| Hızlı Ödeme Linki | Para isteme utancını ortadan kaldırır |
| Çakışma Uyarısı | İki ayrı mahkemede aynı saatte olma rezilliği |
| Hizmet Süresi | "Avukat tembel" algısını "sistem yavaş" gerçeğine çevirir |
| AI Özet | 360 sayfalık dosyaya 5 saniyede hakim olmak |
| Vekalet Uyarısı | Yetkisi bitmiş halde duruşmaya gitme felaketi |

Onaylarsan implementasyona geçeceğim.
