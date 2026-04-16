

## Onaylanan Plan — Uygulama Sırası

Tüm fazlar onaylandı. İki büyük tur halinde uygulayacağım:

### Tur 1 — Avukat Paneli Sadeleştirme (Faz 1+2+6)

**1. Avukat Sidebar (10 → 6 ana öğe)**

Dosya: `src/components/LawyerSidebar.tsx`

Yeni yapı:
```
1. Dashboard
2. Davalar         → Davalarım, Müvekkillerim, Tüm Dosyalarım, Dava İlanları, Tekliflerim
3. Randevular      → Görüşmelerim, Takvim, Müsaitlik
4. Mesajlar
5. Hukuki Araçlar  → Dilekçe & Sözleşme, Emsal Karar, Sözleşme Analizi, Transkript Doğrula
                     [Diğer Araçlar ▾] → Akademik Bilgi Notu, Arabuluculuk
6. Finans          → Gelir & Kazanç, KYC, Abonelik, Hizmetler
   ─────
   Profil & Belgeler  (yeni birleşik)
   Hesap Ayarları     → Google Takvim buraya
   Yardım
   Çıkış
```
"İlanlar" grubu Davalar altına taşınır. "Hizmetler" Finans altına. "Zorunlu Belgeler" tab'ı kaldırılır (Profil & Belgeler altına gider).

**2. Aksiyon Uyarıları — `LawyerActionAlerts.tsx` (yeni)**

Dosya: `src/components/LawyerActionAlerts.tsx` (yeni) — `LawyerDashboardOverview.tsx` içine KPI altına eklenir.

3 onaylanan kart:
- 🟧 **Bekleyen Randevu Onayları** — `appointments` where `lawyer_id=me AND status='pending'`. Yan etiket: "Kalan ret hakkı: X/3" (`lawyer_rejection_limits` ay bazında 3 - rejection_count). CTA: "Onayla" → randevular sekmesi.
- 🟦 **Müvekkil Onayı Bekleyen** — `service_contracts` where `lawyer_signed=true AND client_signed=false` + `installment_payment_plans` where `lawyer_proposed AND client_status='pending'`. CTA: "Hatırlat".
- 🟥 **UYAP Belgesi Bekleyen** — `lawyer_required_documents` veya `appointments` joined where `status='completed' AND escrow_pending AND uyap_uploaded_count<3`. CTA: "Belge Yükle" → ilgili randevu detayına.

Tüm kartlar boş ise "✅ Bugün için bekleyen aksiyon yok" mesajı.

**3. Sayfa Başlık Kompaktlaştırma**

`src/pages/LawyerDashboard.tsx` ve `src/pages/ClientDashboard.tsx`:
- H1: `text-3xl font-bold` → `text-xl font-semibold`
- Açıklama paragrafı: gizle, başlık yanına `?` tooltip ikonu olarak göster
- Demo butonu: solo button → sağda küçük `chip` (h-7 px-3)
- Üst boşluk: `pt-20 pb-8` → `pt-16 pb-4`
- Yaklaşık **60px tasarruf** her sayfada

---

### Tur 2 — Profil Birleştirme + Müvekkil İyileştirmeleri (Faz 3+4)

**4. Avukat Profil & Belgeler Birleşik Sayfa**

Yeni: `src/pages/LawyerProfileHub.tsx` (veya `LawyerDashboard.tsx` içinde "profile-hub" tab)

Üst sekmeler (Tabs):
- **Profil Bilgileri** (mevcut `LawyerProfileForm`)
- **Fotoğraf & CV** (mevcut profil fotoğrafı + CV yükleme alanı)
- **Zorunlu Belgeler** (mevcut `LawyerRequiredDocuments` — UYAP 3 belge)
- **Diploma & Mezuniyet** (mevcut `LawyerGraduationDocUpload`)

Üstte **Profil Tamamlanma Yüzdesi** ilerleme çubuğu:
- 4 ana bölüm × 25% (her bölüm tamamsa)
- Eksik bölümlerde "Tamamla" butonu

Sidebar'daki ayrı `profile`, `documents`, `finance-kyc` (KYC ayrı kalır - finansal) tab'ları → tek `profile-hub`'a yönlenir.

**5. Müvekkil Dashboard İyileştirmeleri**

`src/pages/ClientDashboard.tsx` + `src/components/ClientSidebar.tsx`:

KPI satırına 5. büyük kart:
- **"Avukat Ara"** — primary renk, `Search` ikonu, CTA → `/avukat-ara`

`AlertsSection`'a 3 yeni uyarı tipi (mevcut sorgu yapısına eklenir):
- 📝 **"Hizmet sözleşmenizi onaylamanız bekleniyor"** — `service_contracts` where `client_id=me AND lawyer_signed=true AND client_signed=false`. CTA → randevu detay (sözleşme modal otomatik açılır).
- 💰 **"Avukatınız ödeme planı önerdi"** — `installment_payment_plans` where `client_status='pending'`. CTA → ödeme planı sayfası.
- 📨 **"X dava ilanınıza Y avukat başvurdu"** — `case_applications` count grouped by `case_listing.client_id=me`. CTA → "Başvurularım" sayfası.

Belge talebi uyarısı (mevcut) → tıklayınca `navigate(..., { state: { openUploadModal: true, requestId: ... } })` ile direkt yükleme modal açılır.

**6. Müvekkil Sidebar Küçük Ekleme**

`ClientSidebar.tsx` — "Davalarım" grubuna **"Dava İlanlarım & Teklifler"** alt öğe (mevcut `MyCaseListings` route'una bağlanır).

---

### Teknik Notlar

- **Yeni tablo gerekmiyor** — tüm sorgular mevcut tablolar üzerinden (`appointments`, `lawyer_rejection_limits`, `service_contracts`, `installment_payment_plans`, `lawyer_required_documents`, `case_applications`).
- **Realtime** mevcut `useRealtimeNotifications` zaten bu tabloları dinliyor; aksiyon kartları sayıları otomatik güncellenir.
- **i18n** Türkçe metinler; mevcut `useLanguage` kullanılır.
- **Mobil** Sidebar zaten responsive, başlık kompaktlaştırma mobilde de uygulanır.

### Tahmin

- **Tur 1**: ~6 dosya (LawyerSidebar yeniden yapılandırma, yeni LawyerActionAlerts, LawyerDashboardOverview entegrasyon, LawyerDashboard.tsx tab refactor + başlık, ClientDashboard.tsx başlık)
- **Tur 2**: ~5 dosya (LawyerProfileHub yeni, LawyerDashboard.tsx tab ekle, ClientDashboard.tsx KPI + uyarılar, ClientSidebar küçük ekleme, AlertsSection genişlet)

Tur 1 ile başlayacağım. Onayladıktan sonra Tur 2'ye geçeceğim.

