

## Mahsup Edilebilir Ön Görüşme (Deposit) Modeli

Mevcut sistemde 3 ödeme katmanı zaten var:
1. **Dava Talebi Açma Bedeli** (AAÜT × %5) — `case_listing_fees` tablosu, çalışıyor
2. **Standart Dava Komisyonu** (%5 + %5) — `installment_payments`, çalışıyor
3. **Mikro Hizmetler** (sabit ücret 499/599/750 TL) — `micro_service_requests`, çalışıyor

Eksik olan: **2. ile 3. arasında köprü**. Avukat case listing'e başvurduğunda müvekkil ön görüşme bedelini ödeyecek; bu bedel ya avukatta kalacak (anlaşma yok) ya da toplam ücretten düşülecek (anlaşma var).

### Akış (kazan-kazan)

```text
[1] Müvekkil ilan açar           → AAÜT×%5 öder (case_listing_fees)
[2] Avukat başvurur "Görüşelim"  → case_application + consultation_fee_proposed
[3] Müvekkil kabul eder          → ön görüşme bedeli öder (4000 + 499 platform)
                                   → status: "consultation_paid"
[4] Görüşme yapılır
       ├── Anlaşma OLURSA → consultation_amount, ilk taksite "credit" olarak işlenir
       │                   → installment_payments.credit_from_consultation = 4000
       │                   → grand_total - 4000 kalır
       └── Anlaşma OLMAZSA → escrow 48 saat sonra avukata serbest bırakılır
                            → platform 499 TL'yi cebe koyar
```

### Yapılacaklar

**1. DB Migration** — Yeni tablo `consultation_deposits`:
- `id`, `case_application_id` (FK), `case_listing_id`, `client_id`, `lawyer_id`
- `consultation_amount` (avukat payı, örn 4000), `platform_fee` (sabit 499), `bank_fee`, `grand_total`
- `status`: `proposed` | `paid` | `consulted` | `credited_to_case` | `released_to_lawyer` | `refunded`
- `payment_status`, `iyzico_token`, `paid_at`, `consulted_at`
- `auto_release_date` (görüşme + 48 saat → avukata serbest)
- `credited_appointment_id` (anlaşma olursa hangi randevuya mahsup edildi)

**2. `case_applications` tablosuna kolonlar**:
- `consultation_fee_proposed` (numeric) — avukat başvuruda önerir
- `consultation_status` (text) — `not_required` | `proposed` | `paid` | `completed`

**3. `installment_payments` tablosuna kolon**:
- `credit_from_consultation` (numeric, default 0) — ilk taksitten düşülen ön görüşme tutarı

**4. RPC Fonksiyonları**:
- `propose_consultation_fee(application_id, amount)` — avukat çağırır
- `calculate_consultation_total(amount)` — sabit 499 platform + %2.5 banka hesaplar
- `credit_consultation_to_case(deposit_id, appointment_id)` — anlaşma olduğunda mahsup eder, ilk taksitin `lawyer_net_amount`'ından düşer

**5. Edge Function**: `consultation-deposit-checkout`
- `case-listing-opening-fee-checkout` şablonunu kopyala
- Iyzico CheckoutForm başlatır, `conversationId: cd_<deposit_id>`
- Webhook geldiğinde `consultation_deposits.status = 'paid'` olur

**6. UI Bileşenleri**:
- `LawyerCaseApplicationModal` (mevcut `CaseApplicationModal`'a alan ekle): "Ön Görüşme Bedeli Talep Ediyorum" toggle + tutar inputu (varsayılan AAÜT'ten %20)
- `ClientApplicationDetailModal` (yeni): müvekkil avukatın başvurusunu görür, ön görüşme bedelini ödemek için CTA → `consultation-deposit-checkout` çağrısı
- `ConsultationDepositInfo` kartı: "Bu tutar anlaşma sağlanırsa toplam dava ücretinden mahsup edilecektir" açıklaması ve iki senaryo özeti
- Avukatın `LawyerPaymentPlanForm`'unda mahsup gösterimi: "Müvekkil zaten 4.000 TL ön görüşme ödedi, ilk taksitten düşüldü"

**7. Otomatik mahsup (trigger)**:
- `installment_payments` INSERT olduğunda, ilgili case için `credited_to_case` statüsünde deposit varsa otomatik `credit_from_consultation` doldurulur, ilk taksit tutarından düşülür

**8. 48 saat auto-release** (anlaşma olmazsa):
- `escrow-auto-release` edge function'ına `consultation_deposits` desteği eklenir
- `status = 'consulted' AND auto_release_date < now() AND credited_appointment_id IS NULL` → avukata serbest bırakılır

**9. Sözleşme ekleri** — `ServiceContractModal.tsx` G bölümü:
- "Ön Görüşme Bedeli Mahsup Maddesi" — anlaşma şartları, mahsup mantığı, 48 saat itiraz penceresi
- Müvekkil onaylamadan ödeyemesin

**10. Memory** — `mem://features/payment/consultation-deposit-credit-model.md` oluştur

### Onay sonrası uygulanacak akış

Faz A (DB + RPC) → Faz B (Edge function + Iyzico) → Faz C (Avukat tarafı UI başvuru) → Faz D (Müvekkil tarafı UI ödeme + bilgilendirme) → Faz E (Mahsup trigger + auto-release entegrasyonu) → Faz F (Sözleşme metni + memory)

