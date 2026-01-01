
-- Önceki fonksiyonu ve politikayı kaldır
DROP POLICY IF EXISTS "Lawyers can view their clients" ON clients;
DROP FUNCTION IF EXISTS get_lawyer_client_ids(uuid);

-- Daha basit bir yaklaşım: Supabase foreign key ilişkisi üzerinden erişim
-- Avukatlar appointments üzerinden clients'a erişebilir
-- Bu için clients tablosuna açık bir izin verelim

-- Yeni politika: Avukatlar randevu kaydı olan müvekkilleri görebilir
-- Bu sefer subquery yerine EXISTS kullanarak daha verimli yapıyoruz
CREATE POLICY "Lawyers can view clients with appointments"
ON clients
FOR SELECT
USING (
  EXISTS (
    SELECT 1 
    FROM appointments a
    INNER JOIN lawyers l ON a.lawyer_id = l.id
    WHERE a.client_id = clients.id 
    AND l.user_id = auth.uid()
  )
);
