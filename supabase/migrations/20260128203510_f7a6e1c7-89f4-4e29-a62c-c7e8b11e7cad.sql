-- Test verilerini düzenle (geçerli payment_status değerleri ile)

-- 1. Avukat yanıtı bekleyen randevu (deposit ödenmiş, avukat kabul/red yapacak)
UPDATE appointments 
SET 
  status = 'pending',
  workflow_status = 'awaiting_lawyer_response',
  deposit_paid_at = NOW() - INTERVAL '1 day',
  lawyer_response_deadline = NOW() + INTERVAL '24 hours',
  payment_status = 'pending'
WHERE id = 'f3333333-3333-3333-3333-333333333333';

-- 2. Kalan ödeme bekleyen randevu (avukat kabul etti, müvekkil ödeme yapacak)
UPDATE appointments 
SET 
  status = 'confirmed',
  workflow_status = 'awaiting_remaining_payment',
  deposit_paid_at = NOW() - INTERVAL '2 days',
  remaining_payment_deadline = NOW() + INTERVAL '48 hours',
  payment_status = 'pending'
WHERE id = 'f5555555-5555-5555-5555-555555555555';

-- 3. Belge yükleme bekleyen randevu (ödeme tamamlandı, avukat belge yükleyecek)
UPDATE appointments 
SET 
  status = 'confirmed',
  workflow_status = 'awaiting_documents',
  deposit_paid_at = NOW() - INTERVAL '3 days',
  document_upload_deadline = NOW() + INTERVAL '72 hours',
  payment_status = 'paid'
WHERE id = 'f6666666-6666-6666-6666-666666666666';

-- 4. Admin onayı bekleyen randevu (belgeler yüklendi, admin inceleyecek)
UPDATE appointments 
SET 
  status = 'confirmed',
  workflow_status = 'awaiting_admin_approval',
  deposit_paid_at = NOW() - INTERVAL '4 days',
  admin_approval_deadline = NOW() + INTERVAL '48 hours',
  payment_status = 'paid',
  documents_verified = false
WHERE id = 'f7777777-7777-7777-7777-777777777777';

-- 5. Tamamlanmış randevu
UPDATE appointments 
SET 
  status = 'completed',
  workflow_status = 'completed',
  deposit_paid_at = NOW() - INTERVAL '10 days',
  payment_status = 'paid',
  documents_verified = true,
  payment_release_status = 'released'
WHERE id = 'f8888888-8888-8888-8888-888888888888';

-- 6. İptal edilmiş randevu
UPDATE appointments 
SET 
  status = 'cancelled',
  workflow_status = 'cancelled',
  cancellation_reason = 'Müvekkil tarafından iptal edildi',
  cancelled_by = 'client',
  penalty_amount = 500,
  payment_status = 'refunded'
WHERE id = 'f4444444-4444-4444-4444-444444444444';

-- 7. Belge düzeltme bekleyen yeni bir randevu ekle
INSERT INTO appointments (
  id, client_id, lawyer_id, appointment_date, start_time, end_time,
  consultation_type, price, status, workflow_status,
  deposit_paid_at, document_correction_deadline, payment_status
) VALUES (
  'f9999999-9999-9999-9999-999999999999',
  'e5333bcc-0a3c-4b11-a046-d9258b88f8e7',
  '804bd8f3-9c3d-49a8-b591-806a27c88744',
  NOW() + INTERVAL '15 days',
  '14:00:00',
  '15:00:00',
  'İş Hukuku - İşçi Alacağı Davası',
  9500,
  'confirmed',
  'awaiting_document_correction',
  NOW() - INTERVAL '5 days',
  NOW() + INTERVAL '24 hours',
  'paid'
) ON CONFLICT (id) DO UPDATE SET
  workflow_status = 'awaiting_document_correction',
  document_correction_deadline = NOW() + INTERVAL '24 hours',
  payment_status = 'paid';

-- 8. Depozito bekleyen yeni randevu
INSERT INTO appointments (
  id, client_id, lawyer_id, appointment_date, start_time, end_time,
  consultation_type, price, status, workflow_status, payment_status
) VALUES (
  'faaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'e5333bcc-0a3c-4b11-a046-d9258b88f8e7',
  '804bd8f3-9c3d-49a8-b591-806a27c88744',
  NOW() + INTERVAL '20 days',
  '10:00:00',
  '11:00:00',
  'Ticaret Hukuku - Şirket Davası',
  7500,
  'pending',
  'deposit_pending',
  'pending'
) ON CONFLICT (id) DO UPDATE SET
  workflow_status = 'deposit_pending',
  payment_status = 'pending';