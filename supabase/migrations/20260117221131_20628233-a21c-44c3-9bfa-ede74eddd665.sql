-- =============================================
-- SECURITY INFRASTRUCTURE MIGRATION
-- =============================================

-- 1. Create KVKK consent logs table for data retention compliance
CREATE TABLE IF NOT EXISTS public.kvkk_consent_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    consent_type TEXT NOT NULL,
    consent_given BOOLEAN NOT NULL DEFAULT false,
    ip_address INET,
    user_agent TEXT,
    consent_version TEXT DEFAULT '1.0',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    withdrawn_at TIMESTAMPTZ
);

-- Enable RLS
ALTER TABLE public.kvkk_consent_logs ENABLE ROW LEVEL SECURITY;

-- Users can view their own consent logs
CREATE POLICY "Users can view own consents" ON public.kvkk_consent_logs
    FOR SELECT USING (auth.uid() = user_id);

-- Users can insert their own consents
CREATE POLICY "Users can insert own consents" ON public.kvkk_consent_logs
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 2. Create two-factor authentication table
CREATE TABLE IF NOT EXISTS public.two_factor_auth (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,
    is_enabled BOOLEAN DEFAULT false,
    method TEXT DEFAULT 'totp' CHECK (method IN ('totp', 'sms', 'email')),
    secret_encrypted TEXT,
    backup_codes_encrypted TEXT,
    phone_number TEXT,
    last_verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.two_factor_auth ENABLE ROW LEVEL SECURITY;

-- Users can only access their own 2FA settings
CREATE POLICY "Users can view own 2FA" ON public.two_factor_auth
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own 2FA" ON public.two_factor_auth
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own 2FA" ON public.two_factor_auth
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 3. Create file scan logs for virus scanning records
CREATE TABLE IF NOT EXISTS public.file_scan_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    file_upload_id UUID REFERENCES public.file_uploads(id) ON DELETE CASCADE,
    file_path TEXT NOT NULL,
    scan_status TEXT NOT NULL DEFAULT 'pending' CHECK (scan_status IN ('pending', 'scanning', 'clean', 'infected', 'error')),
    threat_name TEXT,
    scan_engine TEXT,
    scanned_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.file_scan_logs ENABLE ROW LEVEL SECURITY;

-- System can manage scan logs (via service role)
CREATE POLICY "Service role manages scan logs" ON public.file_scan_logs
    FOR ALL USING (true) WITH CHECK (true);

-- 4. Create signed URL access logs
CREATE TABLE IF NOT EXISTS public.signed_url_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    bucket_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    accessed_at TIMESTAMPTZ,
    ip_address INET,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.signed_url_logs ENABLE ROW LEVEL SECURITY;

-- Users can view their own signed URL logs
CREATE POLICY "Users can view own signed URL logs" ON public.signed_url_logs
    FOR SELECT USING (auth.uid() = user_id);

-- Service can insert logs
CREATE POLICY "Service can insert URL logs" ON public.signed_url_logs
    FOR INSERT WITH CHECK (true);

-- 5. Create security events table for monitoring
CREATE TABLE IF NOT EXISTS public.security_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    event_type TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('info', 'warning', 'critical')),
    description TEXT,
    ip_address INET,
    user_agent TEXT,
    metadata JSONB,
    resolved BOOLEAN DEFAULT false,
    resolved_at TIMESTAMPTZ,
    resolved_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.security_events ENABLE ROW LEVEL SECURITY;

-- Admins can view all security events
CREATE POLICY "Admins can view security events" ON public.security_events
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.user_roles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

-- Service can insert security events
CREATE POLICY "Service can insert security events" ON public.security_events
    FOR INSERT WITH CHECK (true);

-- 6. Create data retention policy table for KVKK compliance
CREATE TABLE IF NOT EXISTS public.data_retention_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_name TEXT NOT NULL UNIQUE,
    retention_days INTEGER NOT NULL,
    description TEXT,
    legal_basis TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Insert default retention policies (KVKK compliant)
INSERT INTO public.data_retention_policies (table_name, retention_days, description, legal_basis) VALUES
    ('audit_logs', 3650, 'Denetim kayıtları 10 yıl saklanır', 'KVKK Madde 7'),
    ('payment_transactions', 3650, 'Ödeme kayıtları 10 yıl saklanır', 'VUK 5 yıl + KVKK'),
    ('messages', 1825, 'Mesajlar 5 yıl saklanır', 'Avukatlık Kanunu'),
    ('appointments', 1825, 'Randevular 5 yıl saklanır', 'Avukatlık Kanunu'),
    ('file_uploads', 1825, 'Dosyalar 5 yıl saklanır', 'Avukatlık Kanunu'),
    ('rate_limit_logs', 30, 'Rate limit logları 30 gün saklanır', 'Güvenlik'),
    ('failed_login_attempts', 90, 'Başarısız giriş denemeleri 90 gün saklanır', 'Güvenlik')
ON CONFLICT (table_name) DO NOTHING;

-- Enable RLS
ALTER TABLE public.data_retention_policies ENABLE ROW LEVEL SECURITY;

-- Everyone can read retention policies
CREATE POLICY "Anyone can view retention policies" ON public.data_retention_policies
    FOR SELECT USING (true);

-- Only admins can modify retention policies
CREATE POLICY "Admins can manage retention policies" ON public.data_retention_policies
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.user_roles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

-- 7. Update file_uploads table to track scan status
ALTER TABLE public.file_uploads 
    ADD COLUMN IF NOT EXISTS scanned_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS scan_result TEXT DEFAULT 'pending';

-- 8. Create function to log security events
CREATE OR REPLACE FUNCTION public.log_security_event(
    p_user_id UUID,
    p_event_type TEXT,
    p_severity TEXT,
    p_description TEXT,
    p_ip_address INET DEFAULT NULL,
    p_user_agent TEXT DEFAULT NULL,
    p_metadata JSONB DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_event_id UUID;
BEGIN
    INSERT INTO public.security_events (
        user_id, event_type, severity, description, 
        ip_address, user_agent, metadata
    ) VALUES (
        p_user_id, p_event_type, p_severity, p_description,
        p_ip_address, p_user_agent, p_metadata
    )
    RETURNING id INTO v_event_id;
    
    RETURN v_event_id;
END;
$$;

-- 9. Create function to generate signed URL and log access
CREATE OR REPLACE FUNCTION public.log_signed_url_generation(
    p_user_id UUID,
    p_bucket_name TEXT,
    p_file_path TEXT,
    p_expires_at TIMESTAMPTZ,
    p_ip_address INET DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_log_id UUID;
BEGIN
    INSERT INTO public.signed_url_logs (
        user_id, bucket_name, file_path, expires_at, ip_address
    ) VALUES (
        p_user_id, p_bucket_name, p_file_path, p_expires_at, p_ip_address
    )
    RETURNING id INTO v_log_id;
    
    RETURN v_log_id;
END;
$$;

-- 10. Create index for better query performance on security tables
CREATE INDEX IF NOT EXISTS idx_security_events_user_created 
    ON public.security_events(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_events_type_severity 
    ON public.security_events(event_type, severity);
CREATE INDEX IF NOT EXISTS idx_kvkk_consent_user 
    ON public.kvkk_consent_logs(user_id, consent_type);
CREATE INDEX IF NOT EXISTS idx_file_scan_status 
    ON public.file_scan_logs(scan_status);
CREATE INDEX IF NOT EXISTS idx_signed_url_expires 
    ON public.signed_url_logs(expires_at);

-- 11. Add trigger for updated_at on two_factor_auth
CREATE OR REPLACE FUNCTION public.update_two_factor_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS update_two_factor_auth_updated_at ON public.two_factor_auth;
CREATE TRIGGER update_two_factor_auth_updated_at
    BEFORE UPDATE ON public.two_factor_auth
    FOR EACH ROW
    EXECUTE FUNCTION public.update_two_factor_updated_at();