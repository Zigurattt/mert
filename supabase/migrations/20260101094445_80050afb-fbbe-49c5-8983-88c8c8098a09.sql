
-- FIX: clients tablosunda herkese açık (authenticated) okuma politikasını kaldır ve
-- avukatların sadece randevusu olan müvekkilleri görebileceği güvenli bir politika ekle.

-- 1) Aşırı geniş politikayı kaldır
DROP POLICY IF EXISTS "Authenticated users can view client names" ON public.clients;

-- 2) Avukatın mevcut kullanıcıya ait olup olmadığını güvenli şekilde kontrol eden fonksiyon
CREATE OR REPLACE FUNCTION public.is_client_of_current_lawyer(p_client_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.appointments a
    JOIN public.lawyers l ON l.id = a.lawyer_id
    WHERE a.client_id = p_client_id
      AND l.user_id = auth.uid()
  );
$$;

-- 3) Avukatların kendi müvekkillerini, müvekkillerin de kendi profilini görebilmesi
-- (admin için de has_role ile tam erişim)
CREATE POLICY "Lawyers can view their clients"
ON public.clients
FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id
  OR public.has_role(auth.uid(), 'admin')
  OR public.is_client_of_current_lawyer(id)
);
