-- Test avukatı için kabul edilebilir durumda test randevusu oluştur
-- Avukat: 804bd8f3-9c3d-49a8-b591-806a27c88744 (merthamza111111@gmail.com)

-- Mevcut test verisini güncelle - awaiting_lawyer_response durumunda test davası
UPDATE appointments 
SET 
  status = 'pending',
  workflow_status = 'awaiting_lawyer_response',
  deposit_paid_at = NOW() - INTERVAL '1 day',
  lawyer_response_deadline = NOW() + INTERVAL '24 hours',
  payment_status = 'pending',
  consultation_type = 'İş Hukuku - İşçi Alacağı'
WHERE id = 'f3333333-3333-3333-3333-333333333333';

-- Kabul sonrası ödeme planı oluşturma aşamasındaki test davası
UPDATE appointments 
SET 
  status = 'confirmed',
  workflow_status = 'awaiting_payment_plan',
  deposit_paid_at = NOW() - INTERVAL '2 days',
  payment_status = 'pending',
  consultation_type = 'Ticaret Hukuku - Şirket'
WHERE id = 'f5555555-5555-5555-5555-555555555555';

-- Ödeme planı müvekkil onayı bekleyen test davası
UPDATE appointments 
SET 
  status = 'confirmed',
  workflow_status = 'awaiting_payment_plan_acceptance',
  deposit_paid_at = NOW() - INTERVAL '3 days',
  payment_status = 'pending',
  consultation_type = 'Aile Hukuku - Boşanma'
WHERE id = 'f6666666-6666-6666-6666-666666666666';

-- Ödeme tamamlandı, belge yükleme bekleyen
UPDATE appointments 
SET 
  status = 'confirmed',
  workflow_status = 'awaiting_documents',
  deposit_paid_at = NOW() - INTERVAL '4 days',
  document_upload_deadline = NOW() + INTERVAL '72 hours',
  payment_status = 'paid',
  consultation_type = 'Gayrimenkul Hukuku - Tapu'
WHERE id = 'f7777777-7777-7777-7777-777777777777';

-- payment_plan_negotiation tablosu oluştur (not ve müzakere için)
CREATE TABLE IF NOT EXISTS payment_plan_negotiations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_plan_id UUID NOT NULL REFERENCES lawyer_payment_plans(id) ON DELETE CASCADE,
  appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  sender_type TEXT NOT NULL CHECK (sender_type IN ('lawyer', 'client')),
  sender_user_id UUID,
  message TEXT NOT NULL,
  action_type TEXT NOT NULL CHECK (action_type IN ('note', 'approve', 'reject', 'revision_request')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS politikaları
ALTER TABLE payment_plan_negotiations ENABLE ROW LEVEL SECURITY;

-- Avukat ve müvekkil ilgili randevulara erişebilir
CREATE POLICY "Users can view negotiations for their appointments"
ON payment_plan_negotiations FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM appointments a
    JOIN lawyers l ON a.lawyer_id = l.id
    JOIN clients c ON a.client_id = c.id
    WHERE a.id = payment_plan_negotiations.appointment_id
    AND (l.user_id = auth.uid() OR c.user_id = auth.uid())
  )
);

CREATE POLICY "Users can insert negotiations for their appointments"
ON payment_plan_negotiations FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM appointments a
    JOIN lawyers l ON a.lawyer_id = l.id
    JOIN clients c ON a.client_id = c.id
    WHERE a.id = payment_plan_negotiations.appointment_id
    AND (l.user_id = auth.uid() OR c.user_id = auth.uid())
  )
);