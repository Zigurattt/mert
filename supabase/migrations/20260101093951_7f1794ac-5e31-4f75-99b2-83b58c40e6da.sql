
-- SECURITY DEFINER view'ı kaldır ve güvenli bir alternatif oluştur
DROP VIEW IF EXISTS public.lawyer_client_appointments;

-- Güvenli view oluştur (security_invoker = on - varsayılan)
CREATE VIEW public.lawyer_client_appointments 
WITH (security_invoker = on)
AS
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
JOIN lawyers l ON a.lawyer_id = l.id
WHERE l.user_id = auth.uid();

-- Grant permissions
GRANT SELECT ON public.lawyer_client_appointments TO authenticated;
