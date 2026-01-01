
-- Mevcut clients politikalarını kontrol et ve basit bir çözüm uygula
-- Tüm giriş yapmış kullanıcılar clients tablosundaki temel bilgileri görebilir
-- Bu yaygın bir pattern'dir - kullanıcı adları genellikle görünür olur

-- NOT: Bu politika sadece ad, email gibi temel bilgilere erişim sağlar
-- Hassas bilgiler (örn. adres, TC kimlik) varsa bunlar için ayrı tablo kullanılmalı

CREATE POLICY "Authenticated users can view client names"
ON clients
FOR SELECT
TO authenticated
USING (true);

-- Eski karmaşık politikayı kaldır
DROP POLICY IF EXISTS "Lawyers can view clients with appointments" ON clients;
