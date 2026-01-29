-- f6666666 randevusu için ödeme planı oluştur (awaiting_payment_plan_acceptance durumunda)
INSERT INTO lawyer_payment_plans (
  appointment_id, lawyer_id, total_amount, upfront_amount, 
  installment_count, installment_amount, payment_method, 
  bank_transfer_enabled, bank_details, notes, status
) 
SELECT 
  'f6666666-6666-6666-6666-666666666666',
  '804bd8f3-9c3d-49a8-b591-806a27c88744',
  a.price,
  a.price * 0.5, -- %50 peşinat
  3,
  (a.price * 0.5) / 3, -- Kalan %50'yi 3 taksit
  'mixed',
  true,
  '{"bank_name": "Ziraat Bankası", "iban": "TR12 0001 0012 3456 7890 1234 56", "account_holder": "Av. Mustafa Güzel"}'::jsonb,
  'Ön ödemeyi kredi kartı veya havale ile yapabilirsiniz. Taksitler aylık olarak ödenecektir.',
  'pending'
FROM appointments a
WHERE a.id = 'f6666666-6666-6666-6666-666666666666'
ON CONFLICT (id) DO NOTHING;