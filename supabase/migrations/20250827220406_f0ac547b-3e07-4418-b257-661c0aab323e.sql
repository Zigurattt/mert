-- Add meet_link column to appointments table for Google Meet URLs
ALTER TABLE public.appointments 
ADD COLUMN meet_link TEXT;