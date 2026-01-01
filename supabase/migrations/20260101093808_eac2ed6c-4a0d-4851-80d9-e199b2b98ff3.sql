
-- Mevcut döngüsel bağımlılık yapan politikayı kaldır
DROP POLICY IF EXISTS "Lawyers can view their clients" ON clients;

-- Daha basit ve performanslı bir politika oluştur
-- Avukatlar, randevusu olan müvekkilleri görebilir (SECURITY DEFINER fonksiyon kullanarak)
CREATE OR REPLACE FUNCTION public.get_lawyer_client_ids(lawyer_user_id uuid)
RETURNS SETOF uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT DISTINCT a.client_id
  FROM appointments a
  JOIN lawyers l ON a.lawyer_id = l.id
  WHERE l.user_id = lawyer_user_id;
$$;

-- Yeni politika oluştur
CREATE POLICY "Lawyers can view their clients"
ON clients
FOR SELECT
USING (
  id IN (SELECT get_lawyer_client_ids(auth.uid()))
);
