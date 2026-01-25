
-- Test verileri - Avukat: Mustafa Güzel (677b6c79-5902-4b77-be75-c8a634dab23e)
-- Müvekkil: Mert Hamza (e5333bcc-0a3c-4b11-a046-d9258b88f8e7)

-- 1. AŞAMA: Sadece dava ilanı var, başvuru yok
INSERT INTO case_listings (id, client_id, title, description, specialization, budget, status, expires_at)
VALUES (
  'd1111111-1111-1111-1111-111111111111',
  'e5333bcc-0a3c-4b11-a046-d9258b88f8e7',
  'İş Hukuku - İşe İade Davası',
  'Haksız fesih nedeniyle işe iade davası. TEST Aşama 1: Sadece ilan.',
  'İş Hukuku',
  15000,
  'active',
  now() + interval '30 days'
);

-- 2. AŞAMA: Dava ilanı + Avukat başvurdu
INSERT INTO case_listings (id, client_id, title, description, specialization, budget, status, expires_at)
VALUES (
  'd2222222-2222-2222-2222-222222222222',
  'e5333bcc-0a3c-4b11-a046-d9258b88f8e7',
  'Aile Hukuku - Boşanma Davası',
  'Anlaşmalı boşanma davası. TEST Aşama 2: Avukat başvurdu.',
  'Aile Hukuku',
  20000,
  'active',
  now() + interval '30 days'
);

INSERT INTO case_applications (id, case_listing_id, lawyer_id, message, status)
VALUES (
  'e2222222-2222-2222-2222-222222222222',
  'd2222222-2222-2222-2222-222222222222',
  '677b6c79-5902-4b77-be75-c8a634dab23e',
  'Aile hukuku tecrübem var.',
  'pending'
);

-- 3. AŞAMA: Depozito bekleniyor (payment_status: pending)
INSERT INTO appointments (id, client_id, lawyer_id, appointment_date, start_time, end_time, consultation_type, price, status, workflow_status, payment_status, notes)
VALUES (
  'f3333333-3333-3333-3333-333333333333',
  'e5333bcc-0a3c-4b11-a046-d9258b88f8e7',
  '677b6c79-5902-4b77-be75-c8a634dab23e',
  CURRENT_DATE + interval '3 days',
  '10:00',
  '11:00',
  'video',
  5000,
  'pending',
  'deposit_pending',
  'pending',
  'TEST Aşama 3: Depozito bekleniyor'
);

-- 4. AŞAMA: Depozito ödendi, avukat yanıtı bekleniyor (payment_status: paid)
INSERT INTO appointments (id, client_id, lawyer_id, appointment_date, start_time, end_time, consultation_type, price, status, workflow_status, payment_status, deposit_paid_at, lawyer_response_deadline, notes)
VALUES (
  'f4444444-4444-4444-4444-444444444444',
  'e5333bcc-0a3c-4b11-a046-d9258b88f8e7',
  '677b6c79-5902-4b77-be75-c8a634dab23e',
  CURRENT_DATE + interval '5 days',
  '14:00',
  '15:00',
  'video',
  8000,
  'pending',
  'awaiting_lawyer_response',
  'paid',
  now(),
  now() + interval '48 hours',
  'TEST Aşama 4: Avukat yanıtı bekleniyor'
);

-- 5. AŞAMA: Avukat kabul etti, kalan ödeme bekleniyor
INSERT INTO appointments (id, client_id, lawyer_id, appointment_date, start_time, end_time, consultation_type, price, status, workflow_status, payment_status, deposit_paid_at, remaining_payment_deadline, notes)
VALUES (
  'f5555555-5555-5555-5555-555555555555',
  'e5333bcc-0a3c-4b11-a046-d9258b88f8e7',
  '677b6c79-5902-4b77-be75-c8a634dab23e',
  CURRENT_DATE + interval '7 days',
  '11:00',
  '12:00',
  'in_person',
  12000,
  'confirmed',
  'awaiting_remaining_payment',
  'paid',
  now() - interval '1 day',
  now() + interval '72 hours',
  'TEST Aşama 5: Kalan ödeme bekleniyor'
);

-- 6. AŞAMA: Ödeme tamamlandı, belgeler bekleniyor
INSERT INTO appointments (id, client_id, lawyer_id, appointment_date, start_time, end_time, consultation_type, price, status, workflow_status, payment_status, deposit_paid_at, document_upload_deadline, notes)
VALUES (
  'f6666666-6666-6666-6666-666666666666',
  'e5333bcc-0a3c-4b11-a046-d9258b88f8e7',
  '677b6c79-5902-4b77-be75-c8a634dab23e',
  CURRENT_DATE + interval '10 days',
  '09:00',
  '10:00',
  'video',
  15000,
  'confirmed',
  'awaiting_documents',
  'paid',
  now() - interval '3 days',
  now() + interval '5 days',
  'TEST Aşama 6: Belgeler bekleniyor'
);

-- 7. AŞAMA: Belgeler yüklendi, admin onayı bekleniyor
INSERT INTO appointments (id, client_id, lawyer_id, appointment_date, start_time, end_time, consultation_type, price, status, workflow_status, payment_status, deposit_paid_at, admin_approval_deadline, notes)
VALUES (
  'f7777777-7777-7777-7777-777777777777',
  'e5333bcc-0a3c-4b11-a046-d9258b88f8e7',
  '677b6c79-5902-4b77-be75-c8a634dab23e',
  CURRENT_DATE + interval '14 days',
  '16:00',
  '17:00',
  'video',
  18000,
  'confirmed',
  'awaiting_admin_approval',
  'paid',
  now() - interval '5 days',
  now() + interval '3 days',
  'TEST Aşama 7: Admin onayı bekleniyor'
);

-- 8. AŞAMA: Tamamlanmış dava
INSERT INTO appointments (id, client_id, lawyer_id, appointment_date, start_time, end_time, consultation_type, price, status, workflow_status, payment_status, deposit_paid_at, documents_verified, payment_release_status, notes)
VALUES (
  'f8888888-8888-8888-8888-888888888888',
  'e5333bcc-0a3c-4b11-a046-d9258b88f8e7',
  '677b6c79-5902-4b77-be75-c8a634dab23e',
  CURRENT_DATE - interval '7 days',
  '10:00',
  '11:00',
  'video',
  10000,
  'completed',
  'completed',
  'paid',
  now() - interval '14 days',
  true,
  'released',
  'TEST Aşama 8: Tamamlandı'
);

-- Workflow history
INSERT INTO appointment_workflow_history (appointment_id, action, from_status, to_status, action_by)
VALUES 
  ('f4444444-4444-4444-4444-444444444444', 'Depozito ödendi', 'deposit_pending', 'awaiting_lawyer_response', 'client'),
  ('f5555555-5555-5555-5555-555555555555', 'Avukat kabul etti', 'awaiting_lawyer_response', 'awaiting_remaining_payment', 'lawyer'),
  ('f6666666-6666-6666-6666-666666666666', 'Kalan ödeme yapıldı', 'awaiting_remaining_payment', 'awaiting_documents', 'client'),
  ('f7777777-7777-7777-7777-777777777777', 'Belgeler yüklendi', 'awaiting_documents', 'awaiting_admin_approval', 'lawyer'),
  ('f8888888-8888-8888-8888-888888888888', 'Dava tamamlandı', 'awaiting_admin_approval', 'completed', 'admin');
