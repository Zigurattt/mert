
-- =====================================================
-- PAIRING SYSTEM: Lawyer ↔ Client Encrypted Pairing
-- =====================================================

-- 1) pairing_codes: rotatable, hashed pairing codes per user
CREATE TABLE public.pairing_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  owner_role TEXT NOT NULL CHECK (owner_role IN ('lawyer', 'client')),
  code_hash TEXT NOT NULL UNIQUE,
  code_prefix TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  rotated_at TIMESTAMPTZ
);
CREATE INDEX idx_pairing_codes_owner ON public.pairing_codes(owner_user_id, is_active);
CREATE INDEX idx_pairing_codes_hash ON public.pairing_codes(code_hash) WHERE is_active = true;

ALTER TABLE public.pairing_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own pairing code"
  ON public.pairing_codes FOR SELECT
  TO authenticated
  USING (owner_user_id = auth.uid());

-- No direct INSERT/UPDATE/DELETE: only via SECURITY DEFINER functions

-- 2) lawyer_client_pairings: confirmed matches
CREATE TABLE public.lawyer_client_pairings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  paired_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  paired_via TEXT NOT NULL CHECK (paired_via IN ('code','invite_referral','appointment')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','unpaired')),
  unpaired_at TIMESTAMPTZ,
  unpaired_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (lawyer_id, client_id)
);
CREATE INDEX idx_lcp_lawyer ON public.lawyer_client_pairings(lawyer_id, status);
CREATE INDEX idx_lcp_client ON public.lawyer_client_pairings(client_id, status);

ALTER TABLE public.lawyer_client_pairings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lawyer can view their pairings"
  ON public.lawyer_client_pairings FOR SELECT
  TO authenticated
  USING (
    lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
  );

CREATE POLICY "Client can view their pairings"
  ON public.lawyer_client_pairings FOR SELECT
  TO authenticated
  USING (
    client_id IN (SELECT id FROM public.clients WHERE user_id = auth.uid())
  );

CREATE TRIGGER trg_lcp_updated_at
  BEFORE UPDATE ON public.lawyer_client_pairings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3) pairing_invitations: lawyer-issued referral tokens for new client signups
CREATE TABLE public.pairing_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  referral_token TEXT NOT NULL UNIQUE,
  invited_email TEXT,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '30 days'),
  consumed_at TIMESTAMPTZ,
  consumed_by_client_id UUID REFERENCES public.clients(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pi_token ON public.pairing_invitations(referral_token) WHERE consumed_at IS NULL;
CREATE INDEX idx_pi_lawyer ON public.pairing_invitations(lawyer_id);

ALTER TABLE public.pairing_invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lawyer can view own invitations"
  ON public.pairing_invitations FOR SELECT
  TO authenticated
  USING (
    lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
  );

-- 4) pairing_redeem_attempts: rate-limit log
CREATE TABLE public.pairing_redeem_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  was_success BOOLEAN NOT NULL,
  ip_address INET
);
CREATE INDEX idx_pra_user_time ON public.pairing_redeem_attempts(user_id, attempted_at DESC);

ALTER TABLE public.pairing_redeem_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own attempts"
  ON public.pairing_redeem_attempts FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- =====================================================
-- RPC FUNCTIONS (SECURITY DEFINER)
-- =====================================================

-- Upsert hashed code (called from edge function generate-pairing-code)
CREATE OR REPLACE FUNCTION public.upsert_pairing_code_hash(
  p_code_hash TEXT,
  p_code_prefix TEXT,
  p_role TEXT
) RETURNS UUID
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_user UUID := auth.uid();
  v_id UUID;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  IF p_role NOT IN ('lawyer','client') THEN
    RAISE EXCEPTION 'Invalid role';
  END IF;

  -- Verify the user actually has the claimed role profile
  IF p_role = 'lawyer' AND NOT EXISTS (SELECT 1 FROM public.lawyers WHERE user_id = v_user) THEN
    RAISE EXCEPTION 'No lawyer profile';
  END IF;
  IF p_role = 'client' AND NOT EXISTS (SELECT 1 FROM public.clients WHERE user_id = v_user) THEN
    RAISE EXCEPTION 'No client profile';
  END IF;

  -- Deactivate previous active codes
  UPDATE public.pairing_codes
  SET is_active = false, rotated_at = now()
  WHERE owner_user_id = v_user AND is_active = true;

  INSERT INTO public.pairing_codes (owner_user_id, owner_role, code_hash, code_prefix, is_active)
  VALUES (v_user, p_role, p_code_hash, p_code_prefix, true)
  RETURNING id INTO v_id;

  INSERT INTO public.audit_logs (user_id, action, resource_type, resource_id, metadata)
  VALUES (v_user, 'pairing_code_generated', 'pairing_code', v_id,
          jsonb_build_object('role', p_role, 'prefix', p_code_prefix));

  RETURN v_id;
END;
$$;

-- Redeem a pairing code by its hash (edge function hashes the user input first)
CREATE OR REPLACE FUNCTION public.redeem_pairing_code_by_hash(
  p_code_hash TEXT
) RETURNS TABLE(success BOOLEAN, message TEXT, pairing_id UUID)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_user UUID := auth.uid();
  v_attempts INT;
  v_target_user UUID;
  v_target_role TEXT;
  v_my_lawyer_id UUID;
  v_my_client_id UUID;
  v_other_lawyer_id UUID;
  v_other_client_id UUID;
  v_pairing_id UUID;
  v_lawyer_user UUID;
  v_client_user UUID;
BEGIN
  IF v_user IS NULL THEN
    RETURN QUERY SELECT false, 'Giriş yapmalısınız.'::TEXT, NULL::UUID; RETURN;
  END IF;

  -- Rate limit: max 5 attempts in last 10 minutes
  SELECT COUNT(*) INTO v_attempts
  FROM public.pairing_redeem_attempts
  WHERE user_id = v_user
    AND attempted_at > now() - interval '10 minutes'
    AND was_success = false;
  IF v_attempts >= 5 THEN
    RETURN QUERY SELECT false, 'Çok fazla hatalı deneme. 10 dakika sonra tekrar deneyin.'::TEXT, NULL::UUID; RETURN;
  END IF;

  -- Find code owner
  SELECT owner_user_id, owner_role INTO v_target_user, v_target_role
  FROM public.pairing_codes
  WHERE code_hash = p_code_hash AND is_active = true
  LIMIT 1;

  IF v_target_user IS NULL THEN
    INSERT INTO public.pairing_redeem_attempts (user_id, was_success) VALUES (v_user, false);
    RETURN QUERY SELECT false, 'Geçersiz veya süresi dolmuş kod.'::TEXT, NULL::UUID; RETURN;
  END IF;

  IF v_target_user = v_user THEN
    INSERT INTO public.pairing_redeem_attempts (user_id, was_success) VALUES (v_user, false);
    RETURN QUERY SELECT false, 'Kendi kodunuzu kullanamazsınız.'::TEXT, NULL::UUID; RETURN;
  END IF;

  -- Determine my role + ids
  SELECT id INTO v_my_lawyer_id FROM public.lawyers WHERE user_id = v_user;
  SELECT id INTO v_my_client_id FROM public.clients WHERE user_id = v_user;

  -- Code role must be opposite of caller role
  IF v_target_role = 'lawyer' THEN
    IF v_my_client_id IS NULL THEN
      INSERT INTO public.pairing_redeem_attempts (user_id, was_success) VALUES (v_user, false);
      RETURN QUERY SELECT false, 'Bu kod bir avukata ait. Müvekkil hesabıyla giriş yapın.'::TEXT, NULL::UUID; RETURN;
    END IF;
    SELECT id INTO v_other_lawyer_id FROM public.lawyers WHERE user_id = v_target_user;
    v_other_client_id := v_my_client_id;
  ELSE
    IF v_my_lawyer_id IS NULL THEN
      INSERT INTO public.pairing_redeem_attempts (user_id, was_success) VALUES (v_user, false);
      RETURN QUERY SELECT false, 'Bu kod bir müvekkile ait. Avukat hesabıyla giriş yapın.'::TEXT, NULL::UUID; RETURN;
    END IF;
    SELECT id INTO v_other_client_id FROM public.clients WHERE user_id = v_target_user;
    v_other_lawyer_id := v_my_lawyer_id;
  END IF;

  IF v_other_lawyer_id IS NULL OR v_other_client_id IS NULL THEN
    INSERT INTO public.pairing_redeem_attempts (user_id, was_success) VALUES (v_user, false);
    RETURN QUERY SELECT false, 'Karşı taraf profili eksik.'::TEXT, NULL::UUID; RETURN;
  END IF;

  -- Insert pairing (idempotent if already exists)
  INSERT INTO public.lawyer_client_pairings (lawyer_id, client_id, paired_via, status)
  VALUES (v_other_lawyer_id, v_other_client_id, 'code', 'active')
  ON CONFLICT (lawyer_id, client_id) DO UPDATE
    SET status = 'active', unpaired_at = NULL, unpaired_by = NULL, updated_at = now()
  RETURNING id INTO v_pairing_id;

  INSERT INTO public.pairing_redeem_attempts (user_id, was_success) VALUES (v_user, true);

  -- Notify both sides
  SELECT user_id INTO v_lawyer_user FROM public.lawyers WHERE id = v_other_lawyer_id;
  SELECT user_id INTO v_client_user FROM public.clients WHERE id = v_other_client_id;

  INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
  VALUES
    (v_lawyer_user, '🤝 Yeni Müvekkil Eşleşmesi',
     'Bir müvekkiliniz eşleşme kodunuzu kullanarak panelinize bağlandı.',
     'pairing_created', v_pairing_id, 'lawyer_client_pairing'),
    (v_client_user, '🤝 Avukatınızla Eşleştiniz',
     'Avukatınız panelinize eklendi. Mesajlaşma ve randevu seçenekleri aktif.',
     'pairing_created', v_pairing_id, 'lawyer_client_pairing');

  INSERT INTO public.audit_logs (user_id, action, resource_type, resource_id, metadata)
  VALUES (v_user, 'pairing_code_redeemed', 'lawyer_client_pairing', v_pairing_id,
          jsonb_build_object('paired_via', 'code'));

  RETURN QUERY SELECT true, 'Eşleştiniz!'::TEXT, v_pairing_id;
END;
$$;

-- Get my code metadata (prefix + status only, never plaintext)
CREATE OR REPLACE FUNCTION public.get_my_pairing_code_meta()
RETURNS TABLE(has_code BOOLEAN, code_prefix TEXT, role TEXT, created_at TIMESTAMPTZ)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v_user UUID := auth.uid();
BEGIN
  IF v_user IS NULL THEN
    RETURN QUERY SELECT false, NULL::TEXT, NULL::TEXT, NULL::TIMESTAMPTZ; RETURN;
  END IF;
  RETURN QUERY
    SELECT true, pc.code_prefix, pc.owner_role, pc.created_at
    FROM public.pairing_codes pc
    WHERE pc.owner_user_id = v_user AND pc.is_active = true
    LIMIT 1;
  IF NOT FOUND THEN
    RETURN QUERY SELECT false, NULL::TEXT, NULL::TEXT, NULL::TIMESTAMPTZ;
  END IF;
END;
$$;

-- Create lawyer-issued referral invitation
CREATE OR REPLACE FUNCTION public.create_pairing_invitation(
  p_invited_email TEXT DEFAULT NULL,
  p_referral_token TEXT DEFAULT NULL
) RETURNS TABLE(success BOOLEAN, message TEXT, token TEXT)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_user UUID := auth.uid();
  v_lawyer_id UUID;
  v_token TEXT;
BEGIN
  IF v_user IS NULL THEN
    RETURN QUERY SELECT false, 'Giriş yapmalısınız.'::TEXT, NULL::TEXT; RETURN;
  END IF;
  SELECT id INTO v_lawyer_id FROM public.lawyers WHERE user_id = v_user;
  IF v_lawyer_id IS NULL THEN
    RETURN QUERY SELECT false, 'Sadece avukatlar davet bağlantısı oluşturabilir.'::TEXT, NULL::TEXT; RETURN;
  END IF;

  v_token := COALESCE(p_referral_token, encode(gen_random_bytes(12), 'hex'));

  INSERT INTO public.pairing_invitations (lawyer_id, referral_token, invited_email)
  VALUES (v_lawyer_id, v_token, NULLIF(p_invited_email, ''));

  RETURN QUERY SELECT true, 'Davet bağlantısı oluşturuldu.'::TEXT, v_token;
END;
$$;

-- Consume invitation token (called right after a client signs up via /auth?ref=...)
CREATE OR REPLACE FUNCTION public.consume_pairing_invitation(
  p_token TEXT
) RETURNS TABLE(success BOOLEAN, message TEXT, pairing_id UUID)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_user UUID := auth.uid();
  v_client_id UUID;
  v_inv RECORD;
  v_pairing_id UUID;
  v_lawyer_user UUID;
BEGIN
  IF v_user IS NULL THEN
    RETURN QUERY SELECT false, 'Giriş yapmalısınız.'::TEXT, NULL::UUID; RETURN;
  END IF;
  SELECT id INTO v_client_id FROM public.clients WHERE user_id = v_user;
  IF v_client_id IS NULL THEN
    RETURN QUERY SELECT false, 'Bu özellik müvekkil hesapları içindir.'::TEXT, NULL::UUID; RETURN;
  END IF;

  SELECT * INTO v_inv FROM public.pairing_invitations
  WHERE referral_token = p_token AND consumed_at IS NULL AND expires_at > now()
  FOR UPDATE;

  IF v_inv IS NULL THEN
    RETURN QUERY SELECT false, 'Davet bağlantısı geçersiz veya süresi dolmuş.'::TEXT, NULL::UUID; RETURN;
  END IF;

  INSERT INTO public.lawyer_client_pairings (lawyer_id, client_id, paired_via, status)
  VALUES (v_inv.lawyer_id, v_client_id, 'invite_referral', 'active')
  ON CONFLICT (lawyer_id, client_id) DO UPDATE
    SET status = 'active', unpaired_at = NULL, updated_at = now()
  RETURNING id INTO v_pairing_id;

  UPDATE public.pairing_invitations
  SET consumed_at = now(), consumed_by_client_id = v_client_id
  WHERE id = v_inv.id;

  SELECT user_id INTO v_lawyer_user FROM public.lawyers WHERE id = v_inv.lawyer_id;
  INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
  VALUES
    (v_lawyer_user, '🤝 Davet Ettiğiniz Müvekkil Kaydoldu',
     'Davet bağlantınızla yeni bir müvekkil panelinize eklendi.',
     'pairing_created', v_pairing_id, 'lawyer_client_pairing'),
    (v_user, '✅ Avukatınızla Eşleştiniz',
     'Davet bağlantısı aracılığıyla avukatınız hesabınıza tanımlandı.',
     'pairing_created', v_pairing_id, 'lawyer_client_pairing');

  RETURN QUERY SELECT true, 'Avukatınızla eşleştiniz.'::TEXT, v_pairing_id;
END;
$$;

-- Unpair (either side can dissolve)
CREATE OR REPLACE FUNCTION public.unpair_lawyer_client(p_pairing_id UUID)
RETURNS TABLE(success BOOLEAN, message TEXT)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_user UUID := auth.uid();
  v_p RECORD;
  v_authorized BOOLEAN := false;
BEGIN
  IF v_user IS NULL THEN
    RETURN QUERY SELECT false, 'Giriş yapmalısınız.'::TEXT; RETURN;
  END IF;
  SELECT * INTO v_p FROM public.lawyer_client_pairings WHERE id = p_pairing_id;
  IF v_p IS NULL THEN
    RETURN QUERY SELECT false, 'Eşleşme bulunamadı.'::TEXT; RETURN;
  END IF;
  IF EXISTS (SELECT 1 FROM public.lawyers WHERE id = v_p.lawyer_id AND user_id = v_user) THEN
    v_authorized := true;
  ELSIF EXISTS (SELECT 1 FROM public.clients WHERE id = v_p.client_id AND user_id = v_user) THEN
    v_authorized := true;
  END IF;
  IF NOT v_authorized THEN
    RETURN QUERY SELECT false, 'Yetkiniz yok.'::TEXT; RETURN;
  END IF;
  UPDATE public.lawyer_client_pairings
  SET status = 'unpaired', unpaired_at = now(), unpaired_by = v_user, updated_at = now()
  WHERE id = p_pairing_id;
  RETURN QUERY SELECT true, 'Eşleşme sonlandırıldı.'::TEXT;
END;
$$;
