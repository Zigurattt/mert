
-- Test müvekkilleri oluştur (4 yeni müvekkil + Mert Hamza zaten var)

-- Test müvekkil 2
INSERT INTO clients (id, user_id, name, email, phone, created_at, updated_at)
VALUES (
  'a1111111-1111-1111-1111-111111111111',
  'b1111111-1111-1111-1111-111111111111',
  'Ahmet Yılmaz',
  'ahmet.yilmaz.test@example.com',
  '+90 532 111 1111',
  now(),
  now()
) ON CONFLICT (id) DO NOTHING;

-- Test müvekkil 3
INSERT INTO clients (id, user_id, name, email, phone, created_at, updated_at)
VALUES (
  'a2222222-2222-2222-2222-222222222222',
  'b2222222-2222-2222-2222-222222222222',
  'Fatma Kaya',
  'fatma.kaya.test@example.com',
  '+90 533 222 2222',
  now(),
  now()
) ON CONFLICT (id) DO NOTHING;

-- Test müvekkil 4
INSERT INTO clients (id, user_id, name, email, phone, created_at, updated_at)
VALUES (
  'a3333333-3333-3333-3333-333333333333',
  'b3333333-3333-3333-3333-333333333333',
  'Ali Demir',
  'ali.demir.test@example.com',
  '+90 534 333 3333',
  now(),
  now()
) ON CONFLICT (id) DO NOTHING;

-- Test müvekkil 5
INSERT INTO clients (id, user_id, name, email, phone, created_at, updated_at)
VALUES (
  'a4444444-4444-4444-4444-444444444444',
  'b4444444-4444-4444-4444-444444444444',
  'Zeynep Şahin',
  'zeynep.sahin.test@example.com',
  '+90 535 444 4444',
  now(),
  now()
) ON CONFLICT (id) DO NOTHING;

-- Her müvekkil için farklı hizmetlerden randevular oluştur
-- Avukat ID: 677b6c79-5902-4b77-be75-c8a634dab23e

-- Mert Hamza - Hukuki Danışmanlık - Genel Hukuki Danışmanlık (3500 TL) - Tamamlanmış
INSERT INTO appointments (id, lawyer_id, client_id, appointment_date, start_time, end_time, consultation_type, status, price, payment_status, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  '677b6c79-5902-4b77-be75-c8a634dab23e',
  'e5333bcc-0a3c-4b11-a046-d9258b88f8e7',
  '2026-01-15',
  '10:00',
  '11:00',
  'Hukuki Danışmanlık - Genel Hukuki Danışmanlık',
  'completed',
  3500,
  'paid',
  now() - interval '5 days',
  now()
);

-- Ahmet Yılmaz - Ceza Hukuku - Asliye Ceza Mahkemesi Davası (8000 TL) - Tamamlanmış
INSERT INTO appointments (id, lawyer_id, client_id, appointment_date, start_time, end_time, consultation_type, status, price, payment_status, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  '677b6c79-5902-4b77-be75-c8a634dab23e',
  'a1111111-1111-1111-1111-111111111111',
  '2026-01-10',
  '14:00',
  '15:00',
  'Ceza Hukuku - Asliye Ceza Mahkemesi Davası',
  'completed',
  8000,
  'paid',
  now() - interval '10 days',
  now()
);

-- Fatma Kaya - Aile Hukuku - Boşanma Davası (8000 TL) - Onaylanmış
INSERT INTO appointments (id, lawyer_id, client_id, appointment_date, start_time, end_time, consultation_type, status, price, payment_status, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  '677b6c79-5902-4b77-be75-c8a634dab23e',
  'a2222222-2222-2222-2222-222222222222',
  '2026-01-08',
  '11:00',
  '12:00',
  'Aile Hukuku - Boşanma Davası',
  'confirmed',
  8000,
  'paid',
  now() - interval '15 days',
  now()
);

-- Ali Demir - Anayasa Hukuku - Bireysel Başvuru (10000 TL) - Tamamlanmış
INSERT INTO appointments (id, lawyer_id, client_id, appointment_date, start_time, end_time, consultation_type, status, price, payment_status, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  '677b6c79-5902-4b77-be75-c8a634dab23e',
  'a3333333-3333-3333-3333-333333333333',
  '2026-01-05',
  '09:00',
  '10:00',
  'Anayasa Hukuku - Bireysel Başvuru',
  'completed',
  10000,
  'paid',
  now() - interval '20 days',
  now()
);

-- Zeynep Şahin - Rekabet Hukuku - Haksız Rekabet (10000 TL) - Beklemede
INSERT INTO appointments (id, lawyer_id, client_id, appointment_date, start_time, end_time, consultation_type, status, price, payment_status, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  '677b6c79-5902-4b77-be75-c8a634dab23e',
  'a4444444-4444-4444-4444-444444444444',
  '2026-01-03',
  '15:00',
  '16:00',
  'Rekabet Hukuku - Haksız Rekabet',
  'pending',
  10000,
  'pending',
  now() - interval '2 days',
  now()
);

-- Mert Hamza için ek randevu (devam eden)
INSERT INTO appointments (id, lawyer_id, client_id, appointment_date, start_time, end_time, consultation_type, status, price, payment_status, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  '677b6c79-5902-4b77-be75-c8a634dab23e',
  'e5333bcc-0a3c-4b11-a046-d9258b88f8e7',
  '2026-01-20',
  '14:00',
  '15:00',
  'Hukuki Danışmanlık - Online Danışmanlık',
  'confirmed',
  2000,
  'paid',
  now() - interval '1 day',
  now()
);
