-- Add new columns for work mode and detailed address to lawyers table
ALTER TABLE public.lawyers
ADD COLUMN IF NOT EXISTS work_mode TEXT DEFAULT 'hybrid' CHECK (work_mode IN ('office', 'online', 'hybrid')),
ADD COLUMN IF NOT EXISTS address_city TEXT,
ADD COLUMN IF NOT EXISTS address_district TEXT,
ADD COLUMN IF NOT EXISTS address_neighborhood TEXT,
ADD COLUMN IF NOT EXISTS address_street TEXT,
ADD COLUMN IF NOT EXISTS address_road TEXT,
ADD COLUMN IF NOT EXISTS building_no TEXT,
ADD COLUMN IF NOT EXISTS apartment_no TEXT,
ADD COLUMN IF NOT EXISTS address_full TEXT,
ADD COLUMN IF NOT EXISTS office_lat DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS office_lng DOUBLE PRECISION;

-- Add index for geocoded lawyers
CREATE INDEX IF NOT EXISTS idx_lawyers_office_location ON public.lawyers(office_lat, office_lng) WHERE office_lat IS NOT NULL AND office_lng IS NOT NULL;

-- Add index for work_mode filtering
CREATE INDEX IF NOT EXISTS idx_lawyers_work_mode ON public.lawyers(work_mode);

-- Comment on columns for documentation
COMMENT ON COLUMN public.lawyers.work_mode IS 'office: Sadece yüz yüze, online: Sadece online, hybrid: Her ikisi';
COMMENT ON COLUMN public.lawyers.office_lat IS 'Ofis konumu enlem (latitude)';
COMMENT ON COLUMN public.lawyers.office_lng IS 'Ofis konumu boylam (longitude)';