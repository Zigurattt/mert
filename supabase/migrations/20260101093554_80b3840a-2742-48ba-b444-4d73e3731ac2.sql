
-- Avukatların kendi müvekkillerinin bilgilerini görebilmesi için RLS politikası ekle
CREATE POLICY "Lawyers can view their clients"
ON clients
FOR SELECT
USING (
  id IN (
    SELECT DISTINCT client_id 
    FROM appointments 
    WHERE lawyer_id IN (
      SELECT id FROM lawyers WHERE user_id = auth.uid()
    )
  )
);

-- Admin'lerin tüm müvekkilleri görebilmesi için RLS politikası
CREATE POLICY "Admins can view all clients"
ON clients
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM user_roles 
    WHERE user_id = auth.uid() 
    AND role = 'admin'
  )
);
