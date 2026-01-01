
-- FIX: user_roles üzerinde sonsuz döngüye sebep olan politikaları kaldır.
-- Bu tabloyu istemci tarafından “admin tüm rolleri görsün/yönetsin” şeklinde açmak,
-- policy içinde user_roles'a tekrar sorgu atıldığı için recursion oluşturuyor.

DROP POLICY IF EXISTS "Admins can view all roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can manage all roles" ON public.user_roles;

-- FIX: clients tablosunda user_roles'a doğrudan bakan policy'yi kaldır (recursion tetikliyordu)
DROP POLICY IF EXISTS "Admins can view all clients" ON public.clients;

-- Admin erişimi gerekiyorsa güvenli fonksiyon üzerinden ver (SECURITY DEFINER)
CREATE POLICY "Admins can view all clients"
ON public.clients
FOR SELECT
TO authenticated
USING (public.is_admin(auth.uid()));
