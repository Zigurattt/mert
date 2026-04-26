
# Faz 11 — Ön Görüşme Sonrası Karar Akışı

Müvekkil ile yapılan ön değerlendirme görüşmesi bittiğinde, avukat panelinde otomatik bir **karar sihirbazı** açılacak. Avukat görüşmenin sonucunu sisteme yansıtacak; sistem hangi adıma geçeceğini buna göre belirleyecek. Bu, "danışmanlık → boşluk → davanın belirsizce başlaması" sorunu çözer ve her senaryoda kullanıcıyı tek tıkla bir sonraki adıma taşır.

---

## 1. Genel Akış (State Machine)

`consultation_deposits.status = 'consulted'` olduğunda hem avukatın panelinde **bildirim** hem de görüşme bitiş URL'si üzerinden bir **modal** açılır:

> **"Görüşme tamamlandı. Şimdi ne karar verildi?"**

Akış, görüşmenin türüne göre iki dala ayrılır:

### A) Müvekkil bir **dava türü** seçerek başvurmuştu (case_listing var)
1. **Karar verildi** → Dava türü/konusu doğrula veya değiştir → Ücret & ödeme planı belirle → Müvekkile gönder → Müvekkil onaylarsa avukattan **dava açılış belgeleri** istenir.
2. **Ek bir görüşme daha** → Otomatik yeni `consultation_deposit` kaydı (mahsupsuz devam) + müvekkile randevu daveti.
3. **Dava açılmayacak / İptal** → Çift onaylı uyarı modalı → Dosya `closed_no_case` durumuna alınır → Mahsup yoksa escrow zaten avukata serbest kalır.

### B) Müvekkil **sadece hukuki danışmanlık** aldı (case_listing yok / consultation_only)
1. **Dava açılacak** → Avukatın hizmet verdiği uzmanlık alanları + alt hizmetler listelenir → Müvekkilin durumu hangi alana giriyorsa seçilir → Ücret & ödeme planı → Müvekkile gönder.
2. **Dava açılmayacak** → Süreç kapatılır.
3. **Bir görüşme daha** → Yeni randevu/deposit oluşturulur.

---

## 2. Bildirim & Tetikleme

- `consultation_deposits.status` `paid` → `consulted` geçtiğinde mevcut trigger çalışıyor. Buraya bir **notification insert** eklenecek:
  - `lawyer.user_id`'ye: *"🎯 Görüşme Tamamlandı — Şimdi karar verin"* (action_required tipi, related_id = deposit_id).
- Avukat dashboard'a girdiğinde veya bildirime tıkladığında otomatik **`PostConsultationDecisionModal`** açılır (deeplink: `?decision=<deposit_id>`).
- Modal kapatılsa bile karar verilene kadar avukatın panelinde **kalıcı sticky banner** (LawyerActionAlerts'e yeni satır) görünür.

---

## 3. Yeni Bileşen: `PostConsultationDecisionModal`

`src/components/PostConsultationDecisionModal.tsx` — çok-adımlı sihirbaz (framer-motion ile yumuşak geçişler):

### Adım 1 — Sonuç Türü
3 büyük kart:
- ✅ **Karar Verildi** (büyük yeşil) — varsayılan
- 🔁 **Ek Bir Görüşme Daha Gerekli**
- ❌ **Karar: Dava Açılmayacak**

### Adım 2A (Karar Verildi — case_listing var)
- "Müvekkilin başvurduğu dava: **`<spec> – <service>`**" özeti.
- Toggle: **"Dava türünü/konusunu değiştirmek istiyor musunuz?"**
  - Hayır (default) → mevcut hizmet kullanılır.
  - Evet → avukatın `lawyer_services` tablosundan kendi tanımladığı hizmetler ve `getServicesBySpecialization()` üzerinden alt hizmetler listelenir.
- "İlerle" → Adım 3.

### Adım 2B (Karar Verildi — consultation_only)
- "Müvekkil yalnız danışmanlık aldı. Hangi dava türü açılacak?"
- Avukatın aktif `lawyer_services` listesinden specialization → service zincirleme seçim.
- "İlerle" → Adım 3.

### Adım 3 — Ücret & Ödeme Planı
- Mevcut `LawyerPaymentPlanForm` bileşeni reuse edilecek.
- **AAÜT alt sınır guard**: seçilen hizmetin `baseFee` × modifier sonucu altına düşemez (mevcut `enforceAautPriceFloor` ile).
- **Mahsup gösterimi (only with_credit_option)**: "Ön görüşme bedeli ₺X otomatik ilk taksitten düşülecek" satırı + canlı önizleme.
- Avukat planı kaydeder → `appointments` + `installment_payments` üretilir → müvekkile bildirim gider.

### Adım 4 — Onay Bekleme
- Modal kapanır, bir info-card görünür: *"Plan müvekkile gönderildi. Müvekkil onaylayınca dava belgesi yükleme adımına geçeceksiniz."*

### Adım 2C (Ek görüşme)
- Avukat ek görüşme bedeli ve tarihini önerir (bu yeni `consultation_deposit` mahsupsuz açılır — `session_mode = 'consultation_only'`).
- Müvekkile randevu önerisi gider; mevcut `consultation-deposit-checkout` akışı yeniden kullanılır.

### Adım 2D (Dava açılmayacak)
- **İki kademeli onay**: kırmızı uyarı modalı → "Bu dosya kapatılacak ve görüşme bedeli avukata serbest kalacak. Onaylıyor musunuz?"
- Onaylanırsa `consultation_deposits.status` `closed_no_case` olur (yeni status değeri). Trigger zaten 48h auto-release çalıştıracak.

---

## 4. Müvekkil Onay Akışı (Mevcut + Genişletme)

- `LawyerPaymentPlanForm` zaten plan oluşturuyor; müvekkil tarafında `ClientPaymentPlanView` mevcut. Buraya iki ekleme:
  - **Kaynak gösterimi**: "Bu plan, **`<tarih>`** tarihli ön görüşmeniz sonrası avukat tarafından oluşturuldu."
  - **Mahsup banner**: ödenen ön görüşme tutarı ilk taksitin yanında çizik fiyat + yeni fiyat olarak gösterilir.
- Müvekkil onay verdiğinde `credit_consultation_to_case` RPC zaten çağrılıyor — sadece plan onayına bağlanacak.

---

## 5. Belge Yükleme (Müvekkil Onayı Sonrası)

- Müvekkil planı onayladığında `appointments.workflow_status = 'awaiting_documents'` olur (mevcut akış).
- Avukatın `LawyerActionAlerts`'e yeni bir satır gelir: *"📄 Dava açılış belgelerinizi yükleyin"* — link `LawyerCaseDocumentManager` ekranına götürür (mevcut `lawyer_case_documents` sistemi).

---

## 6. Yeni Status Değerleri (DB Migration)

`consultation_deposits.status` CHECK kısıtına 2 yeni değer eklenecek:
- `decision_pending` — görüşme yapıldı, avukat henüz karar vermedi (consulted'tan sonra otomatik)
- `closed_no_case` — dava açılmama kararı

Yeni kolonlar:
- `consultation_deposits.decision_outcome` TEXT — `case_opened | additional_session | no_case`
- `consultation_deposits.decision_made_at` TIMESTAMPTZ
- `consultation_deposits.linked_appointment_id` UUID — karar = case_opened ise oluşan randevuya referans

Yeni RPC:
- `record_consultation_decision(p_deposit_id, p_outcome, p_metadata jsonb)` — avukatın kararını atomik kaydeder, ilgili side-effect'leri (notification, status update) tetikler.

---

## 7. Dosya Listesi

### Yeni
- `src/components/PostConsultationDecisionModal.tsx` — Çok adımlı karar sihirbazı (framer-motion).
- `src/components/PostConsultationDecisionBanner.tsx` — Avukat dashboard'da kalıcı CTA banner.
- `supabase/migrations/<new>.sql` — Yeni statüs/sütunlar + `record_consultation_decision` RPC + bildirim trigger güncellemesi.

### Güncellenecek
- `src/pages/LawyerDashboard.tsx` — Banner + URL paramı (`?decision=`) yakalama.
- `src/components/LawyerActionAlerts.tsx` — `decision_pending` durumlarını listele.
- `src/components/payment/LawyerStrategySessionsPanel.tsx` — Yeni statüleri ve "Karar Ver" butonunu ekle.
- `src/components/payment/LawyerPaymentPlanForm.tsx` — Modal içinden çağrılabilir mode'a hazır olmasını sağla (props ile preset specialization/service).
- `src/pages/ClientStrategySessions.tsx` — Yeni statüler için timeline güncellemesi + plan onay deeplink.
- `mem://features/payment/consultation-deposit-credit-model.md` — Akış güncellemesi.

---

## 8. TBB Uyumu

- Tüm metinlerde "ticari" terim yok: "Strateji Görüşmesi Sonucu", "Hukuki Yol Haritası", "Dava Açılış Kararı".
- Belirsiz başarı vaadi yok; sadece olgusal seçenekler.
- "Dava açılacak" derken "**Dava açılış kararı alındı**" denir; "garanti/kazanırım" gibi ifadeler hiçbir UI metninde geçmez.

---

Onay verdiğinde önce DB migration'ı oluşturup ardından UI bileşenlerini bağlayacağım.
