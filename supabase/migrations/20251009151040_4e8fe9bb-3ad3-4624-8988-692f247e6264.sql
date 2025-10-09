-- Delete old admin user if exists
DELETE FROM public.user_roles WHERE user_id IN (
  SELECT id FROM auth.users WHERE email = 'admin@avukatimdan.com'
);

DELETE FROM auth.users WHERE email = 'admin@avukatimdan.com';

-- Create new secure admin user
DO $$
DECLARE
  admin_user_id uuid;
BEGIN
  -- Create admin user with secure credentials
  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    email_change,
    email_change_token_new,
    recovery_token
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    gen_random_uuid(),
    'authenticated',
    'authenticated',
    'admin.system@avukatimdan.internal',
    crypt('Adm!n$ecur3P@ss2024#Sys', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"name":"System Administrator","user_type":"admin"}',
    now(),
    now(),
    '',
    '',
    '',
    ''
  )
  RETURNING id INTO admin_user_id;

  -- Add admin role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (admin_user_id, 'admin');
END $$;