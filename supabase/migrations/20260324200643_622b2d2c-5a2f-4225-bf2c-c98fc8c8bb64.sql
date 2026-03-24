
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION public.encrypt_field(plain_text TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  encryption_key TEXT;
BEGIN
  encryption_key := current_setting('app.field_encryption_key', true);
  IF encryption_key IS NULL OR encryption_key = '' THEN
    RETURN plain_text;
  END IF;
  IF plain_text IS NULL OR plain_text = '' THEN
    RETURN plain_text;
  END IF;
  RETURN encode(
    pgp_sym_encrypt(plain_text, encryption_key, 'cipher-algo=aes256'),
    'base64'
  );
EXCEPTION WHEN OTHERS THEN
  RETURN plain_text;
END;
$$;

CREATE OR REPLACE FUNCTION public.decrypt_field(encrypted_text TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  encryption_key TEXT;
BEGIN
  encryption_key := current_setting('app.field_encryption_key', true);
  IF encryption_key IS NULL OR encryption_key = '' THEN
    RETURN encrypted_text;
  END IF;
  IF encrypted_text IS NULL OR encrypted_text = '' THEN
    RETURN encrypted_text;
  END IF;
  BEGIN
    RETURN pgp_sym_decrypt(decode(encrypted_text, 'base64'), encryption_key);
  EXCEPTION WHEN OTHERS THEN
    RETURN encrypted_text;
  END;
EXCEPTION WHEN OTHERS THEN
  RETURN encrypted_text;
END;
$$;

CREATE TABLE IF NOT EXISTS public.encrypted_sensitive_data (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  record_id UUID NOT NULL,
  record_type TEXT NOT NULL,
  field_name TEXT NOT NULL,
  encrypted_value TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (record_id, record_type, field_name)
);

CREATE INDEX IF NOT EXISTS idx_encrypted_data_record ON public.encrypted_sensitive_data(record_id, record_type);
CREATE INDEX IF NOT EXISTS idx_encrypted_data_type ON public.encrypted_sensitive_data(record_type);

ALTER TABLE public.encrypted_sensitive_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage encrypted data"
ON public.encrypted_sensitive_data FOR ALL TO authenticated
USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Lawyers can read their own encrypted data"
ON public.encrypted_sensitive_data FOR SELECT TO authenticated
USING (
  (record_type = 'lawyer' AND EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = record_id AND l.user_id = auth.uid()))
  OR (record_type = 'appointment' AND public.is_lawyer_for_appointment(record_id))
  OR (record_type = 'case_party_info' AND EXISTS (
    SELECT 1 FROM public.case_party_info cpi
    JOIN public.appointments a ON a.id = cpi.appointment_id
    JOIN public.lawyers l ON l.id = a.lawyer_id
    WHERE cpi.id = record_id AND l.user_id = auth.uid()
  ))
);

CREATE POLICY "Clients can read their own encrypted data"
ON public.encrypted_sensitive_data FOR SELECT TO authenticated
USING (
  (record_type = 'client' AND EXISTS (SELECT 1 FROM public.clients c WHERE c.id = record_id AND c.user_id = auth.uid()))
  OR (record_type = 'case_party_info' AND EXISTS (
    SELECT 1 FROM public.case_party_info cpi
    JOIN public.appointments a ON a.id = cpi.appointment_id
    JOIN public.clients c ON c.id = a.client_id
    WHERE cpi.id = record_id AND c.user_id = auth.uid()
  ))
);

CREATE POLICY "Users can insert their own encrypted data"
ON public.encrypted_sensitive_data FOR INSERT TO authenticated
WITH CHECK (
  (record_type = 'client' AND EXISTS (SELECT 1 FROM public.clients c WHERE c.id = record_id AND c.user_id = auth.uid()))
  OR (record_type = 'lawyer' AND EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = record_id AND l.user_id = auth.uid()))
);

CREATE POLICY "Users can update their own encrypted data"
ON public.encrypted_sensitive_data FOR UPDATE TO authenticated
USING (
  (record_type = 'client' AND EXISTS (SELECT 1 FROM public.clients c WHERE c.id = record_id AND c.user_id = auth.uid()))
  OR (record_type = 'lawyer' AND EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = record_id AND l.user_id = auth.uid()))
);

CREATE TRIGGER update_encrypted_sensitive_data_updated_at
BEFORE UPDATE ON public.encrypted_sensitive_data
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE IF NOT EXISTS public.encryption_audit_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  operation TEXT NOT NULL,
  record_type TEXT NOT NULL,
  record_id UUID,
  field_name TEXT,
  ip_address INET,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_enc_audit_user ON public.encryption_audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_enc_audit_record ON public.encryption_audit_log(record_id, record_type);
CREATE INDEX IF NOT EXISTS idx_enc_audit_created ON public.encryption_audit_log(created_at DESC);

ALTER TABLE public.encryption_audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view encryption audit log"
ON public.encryption_audit_log FOR SELECT TO authenticated
USING (public.is_admin(auth.uid()));

CREATE POLICY "System can insert encryption audit log"
ON public.encryption_audit_log FOR INSERT TO authenticated
WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.upsert_encrypted_field(
  p_record_id UUID,
  p_record_type TEXT,
  p_field_name TEXT,
  p_plain_value TEXT
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_encrypted TEXT;
BEGIN
  v_encrypted := public.encrypt_field(p_plain_value);
  INSERT INTO public.encrypted_sensitive_data (record_id, record_type, field_name, encrypted_value)
  VALUES (p_record_id, p_record_type, p_field_name, v_encrypted)
  ON CONFLICT (record_id, record_type, field_name)
  DO UPDATE SET encrypted_value = EXCLUDED.encrypted_value, updated_at = now();
  INSERT INTO public.encryption_audit_log (user_id, operation, record_type, record_id, field_name)
  VALUES (auth.uid(), 'encrypt', p_record_type, p_record_id, p_field_name);
END;
$$;

CREATE OR REPLACE FUNCTION public.read_encrypted_field(
  p_record_id UUID,
  p_record_type TEXT,
  p_field_name TEXT
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_encrypted TEXT;
  v_decrypted TEXT;
BEGIN
  SELECT encrypted_value INTO v_encrypted
  FROM public.encrypted_sensitive_data
  WHERE record_id = p_record_id AND record_type = p_record_type AND field_name = p_field_name;
  IF v_encrypted IS NULL THEN
    RETURN NULL;
  END IF;
  v_decrypted := public.decrypt_field(v_encrypted);
  INSERT INTO public.encryption_audit_log (user_id, operation, record_type, record_id, field_name)
  VALUES (auth.uid(), 'decrypt', p_record_type, p_record_id, p_field_name);
  RETURN v_decrypted;
END;
$$;
