

## Müvekkil 360° Detay Paneli — Davalarım'dan Açılan Tam Ekran Görünüm

Avukat "Davalarım" sayfasında bir müvekkile tıkladığında **tam sayfa kaplayan, tüm bilgileri gösteren detay paneli** açılacak. Tüm veriler gerçek DB'den çekilecek, demo modundan çıkınca canlı çalışacak.

---

### A) Giriş Noktası — `LawyerMyCases.tsx`

- Üst segmented control: **[Randevulara Göre] [Müvekkillere Göre]**
- "Müvekkillere Göre" seçilince appointments → `client_id` ile grupla
- Her müvekkil için özet kart: ad, aktif dava türü, aşama, ödeme durumu
- Sıralama: Aciliyet · Son Güncelleme · Toplam Ödeme
- Karta tıkla → `selectedClientId` state → tam sayfa `ClientFullDetailView` aç

---

### B) Yeni Bileşen — `ClientFullDetailView.tsx` (Tam Sayfa)

Mevcut `ClientDetailPanel` yerine sıfırdan yazılan, scroll'lu, sekmeli tam sayfa görünüm.

**1. Üst Header Bandı (sticky)**
- Geri butonu · Avatar · Ad Soyad · Telefon · E-posta
- Hızlı aksiyon butonları: [Mesaj At] [Randevu Ver] [Video Görüşme] [Not Ekle]
- Sağda: aciliyet rozeti + son güncelleme

**2. KPI Şeridi (4 kart)**
- Aktif Dava Sayısı
- Toplam Ödenen Tutar
- Bekleyen Ödeme
- Sonraki Görüşme (tarih + countdown)

**3. Sekmeler**

**Sekme 1 — Genel Bakış**
- Müvekkilin başvuru özeti (`appointments.consultation_type`, `case_subject`)
- Son 5 aktivite timeline'ı (`case_timeline` + appointments updates)
- Recharts: Aylık ödeme bar chart

**Sekme 2 — Davalar & Aşama**
- Her appointment için **CaseStageCard**:
  - Workflow stage progress bar (Aşama X/6)
  - Mevcut aşama açıklaması + sonraki aksiyon
  - Deadline countdown (`lawyer_response_deadline`, `document_upload_deadline`)
  - Dava türü chip (Hukuki Danışmanlık / Boşanma / Ceza vb.)
  - Randevu tarihi + saat + "Yeniden Planla" butonu
- `lawyer_case_files` varsa → Pizza tracker (`case_file_steps` her step için tick)

**Sekme 3 — Ödemeler & Taksitler**
- **Ödeme Plan Widget** (`lawyer_payment_plans` + `installment_payments`):
  - Görsel ilerleme: ▓▓▓▓░░░░ 4/8 taksit
  - Her taksit satırı: Tutar · Vade · Yöntem (EFT/Kredi Kartı) · Durum (Ödendi/Bekliyor/Gecikmiş) · Ödeme tarihi
  - "EFT dekontunu görüntüle" linki (`bank_transfer_receipts`)
- Recharts pie: Ödenen vs Kalan
- Toplam: Ödenen · Kalan · Sonraki vade

**Sekme 4 — Mesajlar**
- `SecureMessaging` mevcut bileşen embed (en son confirmed+paid appointment için)
- Mesaj kilidi yoksa bilgilendirme

**Sekme 5 — Belgeler**
- `shared_documents` listesi (yüklenen UYAP belgeleri vb.)
- `lawyer_pending_documents` durumu

**Sekme 6 — Notlar**
- `lawyer_client_notes` — özel not ekleme/düzenleme

---

### C) Veri Çekimi (Tek Hook)

Yeni `src/hooks/useClientFullDetails.ts`:
- Tek `client_id` alır
- Paralel sorgular: clients, appointments (workflow + payment), lawyer_payment_plans, installment_payments, lawyer_case_files, case_file_steps, shared_documents, case_timeline, lawyer_client_notes, bank_transfer_receipts
- `useCaseRealtime` ile 5 tabloya subscription (appointments, installment_payments, case_file_steps, lawyer_case_files, messages)
- Loading/error states + computed alanlar (kpis, urgencyScore, activeStage)

---

### D) Demo Modu Görünürlüğü

- Tüm sayfada amber `(Demo)` rozeti her veri kartında
- Demo modundan çıkınca aynı sorgular gerçek DB'ye gidiyor — kod aynı, kaynak değişiyor

---

### E) Dosya Değişiklikleri

**Yeni:**
- `src/components/lawyer-clients/ClientFullDetailView.tsx` — tam sayfa container
- `src/components/lawyer-clients/CaseStageCard.tsx` — appointment workflow kartı
- `src/components/lawyer-clients/PaymentPlanWidget.tsx` — taksit görselleştirme
- `src/components/lawyer-clients/ClientKPIBar.tsx` — 4 KPI kart
- `src/components/lawyer-clients/ClientActivityTimeline.tsx` — son aktiviteler
- `src/hooks/useClientFullDetails.ts` — birleşik veri hook'u

**Güncellenen:**
- `src/pages/LawyerMyCases.tsx` — segmented control + müvekkil grupları + selectedClientId
- `src/components/LawyerDashboard.tsx` — selectedClientId state cases-hub için
- `src/utils/demoDataGenerator.ts` — taksit + payment plan demo verisi

**Migration gerekmez** — tüm tablolar mevcut.

### Tahmin

Tek iterasyon · ~9 dosya · Onayla başlıyorum.

