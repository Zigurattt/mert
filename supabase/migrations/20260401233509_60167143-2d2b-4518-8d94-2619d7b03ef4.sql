
-- KVKK Uyumlu Hassas Dosya Erişim Logları (Silinemez)
CREATE TABLE public.sensitive_file_access_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  file_path TEXT NOT NULL,
  bucket_name TEXT NOT NULL,
  access_type TEXT NOT NULL DEFAULT 'view',
  ip_address INET,
  user_agent TEXT,
  resource_type TEXT NOT NULL,
  resource_id UUID,
  session_id TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Constraint: access_type değerleri
ALTER TABLE public.sensitive_file_access_logs
  ADD CONSTRAINT chk_access_type CHECK (access_type IN ('view', 'download', 'share', 'print', 'signed_url'));

-- RLS etkinleştir
ALTER TABLE public.sensitive_file_access_logs ENABLE ROW LEVEL SECURITY;

-- Adminler tüm logları görebilir
CREATE POLICY "Admins can view all access logs"
  ON public.sensitive_file_access_logs
  FOR SELECT
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Kullanıcılar sadece kendi loglarını görebilir
CREATE POLICY "Users can view own access logs"
  ON public.sensitive_file_access_logs
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Kimliği doğrulanmış herkes log ekleyebilir
CREATE POLICY "Authenticated users can insert logs"
  ON public.sensitive_file_access_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- SİLİNEMEZ: DELETE tamamen engellenir (RLS ile)
-- (Hiçbir DELETE policy yok = kimse silemez)

-- UPDATE tamamen engellenir (trigger ile)
CREATE OR REPLACE FUNCTION public.prevent_access_log_modification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  RAISE EXCEPTION 'KVKK uyumlu erişim logları değiştirilemez veya silinemez. Bu bir yasal zorunluluktur.';
  RETURN NULL;
END;
$$;

CREATE TRIGGER trg_prevent_access_log_update
  BEFORE UPDATE ON public.sensitive_file_access_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_access_log_modification();

CREATE TRIGGER trg_prevent_access_log_delete
  BEFORE DELETE ON public.sensitive_file_access_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_access_log_modification();

-- Performans indeksleri
CREATE INDEX idx_sensitive_access_user ON public.sensitive_file_access_logs(user_id);
CREATE INDEX idx_sensitive_access_created ON public.sensitive_file_access_logs(created_at DESC);
CREATE INDEX idx_sensitive_access_resource ON public.sensitive_file_access_logs(resource_type, resource_id);
CREATE INDEX idx_sensitive_access_bucket ON public.sensitive_file_access_logs(bucket_name, file_path);

-- SECURITY DEFINER fonksiyon: log ekleme (edge function ve client tarafından kullanılır)
CREATE OR REPLACE FUNCTION public.log_sensitive_file_access(
  p_file_path TEXT,
  p_bucket_name TEXT,
  p_access_type TEXT,
  p_resource_type TEXT,
  p_resource_id UUID DEFAULT NULL,
  p_ip_address INET DEFAULT NULL,
  p_user_agent TEXT DEFAULT NULL,
  p_session_id TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_log_id UUID;
BEGIN
  INSERT INTO public.sensitive_file_access_logs (
    user_id, file_path, bucket_name, access_type,
    ip_address, user_agent, resource_type, resource_id,
    session_id, metadata
  ) VALUES (
    auth.uid(), p_file_path, p_bucket_name, p_access_type,
    p_ip_address, p_user_agent, p_resource_type, p_resource_id,
    p_session_id, p_metadata
  )
  RETURNING id INTO v_log_id;
  
  RETURN v_log_id;
END;
$$;
