

## Müvekkil Ödeme Deneyimi: Sözleşme Modalı Sadeleştirme + Ödeme Planı Oluşturucu

Hizmet Sözleşmesi modalındaki ücret bilgilerini müvekkili rahatlatacak şekilde sadeleştirip "şimdi ödenecek / sonra belirlenecek" diline indirgeyecek, AAÜT uyarılarını yalnızca anlamlı koşulda göstereceğiz, animasyon ritmini iyileştirip "azalt" seçeneği ekleyeceğiz ve müvekkilin asıl dava ücreti için kendi ödeme planını taslak olarak oluşturabileceği yeni bir ekran ekleyeceğiz.

### 1. ServiceContractModal — Ücret Anlatımı Sadeleşmesi

`src/components/ServiceContractModal.tsx` içindeki müvekkil görünümü:

- **Çıkarılacak (müvekkil görünümünden)**: "Müvekkil Ödemesi (kalan)", "Sistem Kullanım Bedeli kalemi", "Mahsup sonrası kalan", "Avukat Geliri", "Müvekkilin Ödeyeceği Toplam" tabloları. Bu bilgiler tam sözleşme metninde (PDF + ScrollArea) korunur — yalnızca üstteki vurgu kartlarından temizlenir.
- **Tutulacak / vurgulanacak**: Tek odak "Şimdi ödenecek = Ön görüşme bedeli". Asıl dava ücreti için sabit tutar gösterilmez; bunun yerine "ön görüşme sonrası birlikte belirlenir" mesajı.
- **AAÜT uyarısı**: Yalnızca `consultationFeeProposed > 0 && (selectedService veya bütçe baremi belirgin değilse)` durumlarında küçük bir bilgi pop-over ile gösterilir. Şu anki sürekli AAÜT/45.000 ₺ baremi metni müvekkil panelinde gizlenir; gerekirse "Detayları gör" linkiyle açılır.
- **Zaman çizelgesi (yeni)**: Ön görüşme bedelinin yaşam döngüsü 4 adımlı dikey timeline:
  1. Ödeme alınır → Emanet hesabına geçer
  2. Ön görüşme yapılır (planlanan tarih)
  3. Görüşme sonrası karar (mahsup / iade / danışmanlık ücreti)
  4. Avukata aktarım veya iade — 48 saat itiraz penceresi
- **Animasyonlar**: Mevcut staggered `animate-fade-in` / `animate-scale-in` zincirine `transition-[transform,opacity] duration-500 ease-out` eklenir, gecikmeler 60→90ms aralıklarına yumuşatılır. Modal başlığında küçük bir "Hareketi azalt" toggle'ı (Switch) yer alır; aktifken `prefers-reduced-motion` davranışı simüle edilir: tüm `animate-*` sınıfları kaldırılır, sadece opacity geçişi kalır. Ayrıca CSS düzeyinde `@media (prefers-reduced-motion: reduce)` kuralı `index.css`'e eklenir.

### 2. Yeni Ekran: ClientPaymentPlanDraft

Yeni dosya: `src/components/payment/ClientPaymentPlanDraft.tsx`

Müvekkil ön görüşme öncesi/sonrası asıl dava ücretini nasıl ödeyebileceğini görselleştirir. **Bağlayıcı değil — taslak**; avukat onayına gönderilir.

**Giriş alanları:**
- Tahmini hizmet bedeli (önceden bütçe ile dolu, düzenlenebilir)
- Peşinat tutarı (₺ veya %)
- Taksit sayısı (1, 2, 3, 6, 9, 12)
- Ödeme yöntemi karması: Kredi Kartı / EFT / Karma
- "EFT serbest tutar" alanı: müvekkil her ay istediği tutarı önerir, sistem geri kalanı kalan taksitlere otomatik dağıtır.

**Çıktı:**
- Aylık ödeme tablosu (vade, tutar, yöntem)
- "Avukata öneri olarak gönder" butonu → mevcut `payment_plan_proposals` akışına bağlanır (`PaymentPlanNegotiation` ile uyumlu)
- "Sadece kendim için kaydet" → localStorage taslağı

**Erişim noktaları:**
- ServiceContractModal içinde "Asıl ücret için ödeme planı oluştur" butonu (alt bilgi kartında)
- `MyApplications` sayfasında her başvuru kartının altında ikinci bir buton: "Ödeme planı taslağı"

### 3. Tutarlı Dil — "Şimdi / Sonra" Sözlüğü

Aşağıdaki bileşenlerde "toplam, dağılım, brüt, mahsup" gibi karmaşık ifadeler müvekkil görünümünde "Şimdi ödenecek" + "Görüşmeden sonra belirlenir" şablonuna çekilir:

- `src/components/ServiceContractModal.tsx` (üst görsel kartlar — sözleşme metni dokunulmaz)
- `src/components/payment/ConsultationDepositCard.tsx` (zaten yakın; başlık ve breakdown etiketleri sadeleştirilir)
- `src/components/ConsultationFeePopup.tsx` (Ödeme Detayı bölümünden "%12 satırı" küçük dipnota indirilir, vurgu "Şimdi ödenecek" üzerine kayar)

### 4. Animasyon Erişilebilirliği

- `src/index.css`'e global `@media (prefers-reduced-motion: reduce)` bloğu eklenir; tüm `animate-fade-in`, `animate-scale-in`, `hover-scale` etkileri sıfırlanır.
- ServiceContractModal başlığına `Switch` (mevcut `src/components/ui/switch.tsx`) yerleştirilir; durum `useState<boolean>` ile tutulur ve `localStorage("avd:reduceMotion")` üzerinden kalıcılaştırılır. Aktifken modalın kök `<div>`'ine `data-reduce-motion="true"` eklenir; CSS bu attribute altındaki tüm `animate-*` sınıflarını devre dışı bırakır.

### Etkilenen Dosyalar (özet)

- Düzenlenecek: `src/components/ServiceContractModal.tsx`, `src/components/payment/ConsultationDepositCard.tsx`, `src/components/ConsultationFeePopup.tsx`, `src/components/CaseApplications.tsx`, `src/index.css`
- Yeni: `src/components/payment/ClientPaymentPlanDraft.tsx`

### Risk & Geri Alınabilirlik

- Sözleşme tam metni (PDF + ScrollArea) **değişmez** → hukuki içerik korunur.
- Ödeme planı taslağı bağlayıcı değildir; yalnızca öneri olarak gönderilir, mevcut `payment_plan_proposals` tablosunu kullanır → DB şeması değişikliği yok.
- AAÜT alt sınır kontrolleri avukat tarafında aynı kalır; müvekkil ekranındaki uyarı sadece sunum katmanında gizlenir.

