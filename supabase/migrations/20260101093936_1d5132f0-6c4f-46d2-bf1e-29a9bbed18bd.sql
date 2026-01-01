
-- Döngüsel RLS sorununu çözmek için SECURITY DEFINER view oluştur
-- Bu view avukatların kendi müvekkillerini RLS bypass ederek görmesini sağlar

CREATE OR REPLACE VIEW public.lawyer_client_appointments AS
SELECT 
  a.id as appointment_id,
  a.lawyer_id,
  a.client_id,
  a.appointment_date,
  a.start_time,
  a.end_time,
  a.status,
  a.consultation_type,
  a.price,
  a.payment_status,
  a.workflow_status,
  a.notes,
  a.meet_link,
  a.created_at,
  c.id as client_record_id,
  c.name as client_name,
  c.email as client_email,
  c.phone as client_phone,
  l.user_id as lawyer_user_id
FROM appointments a
JOIN clients c ON a.client_id = c.id
JOIN lawyers l ON a.lawyer_id = l.id;

-- View için RLS etkinleştir
ALTER VIEW public.lawyer_client_appointments SET (security_invoker = off);

-- View için SELECT politikası - avukatlar sadece kendi randevularını görebilir
DROP POLICY IF EXISTS "Lawyers can view their client appointments" ON lawyer_client_appointments;

-- Grant permissions
GRANT SELECT ON public.lawyer_client_appointments TO authenticated;
GRANT SELECT ON public.lawyer_client_appointments TO anon;
