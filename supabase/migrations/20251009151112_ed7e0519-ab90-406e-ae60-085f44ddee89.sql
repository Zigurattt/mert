-- Update admin password to more secure one
UPDATE auth.users
SET 
  encrypted_password = crypt('Adm!n$ecur3P@ss2024#Sys', gen_salt('bf')),
  raw_user_meta_data = '{"name":"System Administrator","user_type":"admin"}'::jsonb
WHERE email = 'admin.system@avukatimdan.internal';