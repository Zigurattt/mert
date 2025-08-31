-- Enable pgcrypto extension for encryption
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create a function to encrypt tokens securely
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to decrypt tokens securely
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a secure view for accessing decrypted tokens
CREATE OR REPLACE VIEW google_tokens_decrypted AS
SELECT 
  id,
  user_id,
  decrypt_token(access_token) as access_token,
  decrypt_token(refresh_token) as refresh_token,
  expires_at,
  google_user_id,
  email,
  created_at,
  updated_at
FROM google_tokens
WHERE user_id::text = auth.uid()::text;

-- Create a function to safely insert encrypted tokens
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
  
  INSERT INTO google_tokens (
    user_id,
    access_token,
    refresh_token,
    expires_at,
    google_user_id,
    email
  ) VALUES (
    p_user_id,
    encrypt_token(p_access_token),
    encrypt_token(p_refresh_token),
    p_expires_at,
    p_google_user_id,
    p_email
  )
  RETURNING id INTO token_id;
  
  RETURN token_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to safely update encrypted tokens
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
  
  UPDATE google_tokens 
  SET 
    access_token = encrypt_token(p_access_token),
    refresh_token = encrypt_token(p_refresh_token),
    expires_at = p_expires_at,
    google_user_id = p_google_user_id,
    email = p_email,
    updated_at = now()
  WHERE user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Revoke direct access to the google_tokens table for regular users
REVOKE ALL ON google_tokens FROM authenticated;
REVOKE ALL ON google_tokens FROM anon;

-- Grant access only to the secure functions and view
GRANT SELECT ON google_tokens_decrypted TO authenticated;
GRANT EXECUTE ON FUNCTION insert_encrypted_google_token TO authenticated;
GRANT EXECUTE ON FUNCTION update_encrypted_google_token TO authenticated;