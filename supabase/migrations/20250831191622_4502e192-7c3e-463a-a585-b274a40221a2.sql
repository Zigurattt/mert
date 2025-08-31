-- Fix security definer functions by setting search path
CREATE OR REPLACE FUNCTION encrypt_token(token TEXT)
RETURNS TEXT AS $$
BEGIN
  -- Use a combination of user session and server secret for encryption
  RETURN encode(
    pgp_sym_encrypt(
      token,
      concat(auth.uid()::text, current_setting('app.jwt_secret', true))
    ),
    'base64'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

CREATE OR REPLACE FUNCTION decrypt_token(encrypted_token TEXT)
RETURNS TEXT AS $$
BEGIN
  -- Decrypt using the same key combination
  RETURN pgp_sym_decrypt(
    decode(encrypted_token, 'base64'),
    concat(auth.uid()::text, current_setting('app.jwt_secret', true))
  );
EXCEPTION
  WHEN OTHERS THEN
    -- Return null if decryption fails (invalid user or corrupted data)
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

CREATE OR REPLACE FUNCTION insert_encrypted_google_token(
  p_user_id UUID,
  p_access_token TEXT,
  p_refresh_token TEXT,
  p_expires_at TIMESTAMP WITH TIME ZONE,
  p_google_user_id TEXT,
  p_email TEXT
)
RETURNS UUID AS $$
DECLARE
  token_id UUID;
BEGIN
  -- Only allow users to insert their own tokens
  IF p_user_id::text != auth.uid()::text THEN
    RAISE EXCEPTION 'Unauthorized: Cannot insert tokens for other users';
  END IF;
  
  INSERT INTO public.google_tokens (
    user_id,
    access_token,
    refresh_token,
    expires_at,
    google_user_id,
    email
  ) VALUES (
    p_user_id,
    public.encrypt_token(p_access_token),
    public.encrypt_token(p_refresh_token),
    p_expires_at,
    p_google_user_id,
    p_email
  )
  RETURNING id INTO token_id;
  
  RETURN token_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

CREATE OR REPLACE FUNCTION update_encrypted_google_token(
  p_user_id UUID,
  p_access_token TEXT,
  p_refresh_token TEXT,
  p_expires_at TIMESTAMP WITH TIME ZONE,
  p_google_user_id TEXT,
  p_email TEXT
)
RETURNS VOID AS $$
BEGIN
  -- Only allow users to update their own tokens
  IF p_user_id::text != auth.uid()::text THEN
    RAISE EXCEPTION 'Unauthorized: Cannot update tokens for other users';
  END IF;
  
  UPDATE public.google_tokens 
  SET 
    access_token = public.encrypt_token(p_access_token),
    refresh_token = public.encrypt_token(p_refresh_token),
    expires_at = p_expires_at,
    google_user_id = p_google_user_id,
    email = p_email,
    updated_at = now()
  WHERE user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

-- Replace the security definer view with a secure function instead
DROP VIEW IF EXISTS google_tokens_decrypted;

CREATE OR REPLACE FUNCTION get_user_google_token()
RETURNS TABLE (
  id UUID,
  user_id UUID,
  access_token TEXT,
  refresh_token TEXT,
  expires_at TIMESTAMP WITH TIME ZONE,
  google_user_id TEXT,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    gt.id,
    gt.user_id,
    public.decrypt_token(gt.access_token) as access_token,
    public.decrypt_token(gt.refresh_token) as refresh_token,
    gt.expires_at,
    gt.google_user_id,
    gt.email,
    gt.created_at,
    gt.updated_at
  FROM public.google_tokens gt
  WHERE gt.user_id::text = auth.uid()::text;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

-- Grant access to the new secure function
GRANT EXECUTE ON FUNCTION get_user_google_token TO authenticated;