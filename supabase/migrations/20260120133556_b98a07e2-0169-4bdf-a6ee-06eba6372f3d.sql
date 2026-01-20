-- Add metadata column to case_listings table to store client answers, factors, and language
ALTER TABLE public.case_listings 
ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';

-- Add comment explaining the metadata structure
COMMENT ON COLUMN public.case_listings.metadata IS 'Stores client form data: language, factors, questions, subSpecialization, totalImpactPercent, nispiAmount, selectedService';