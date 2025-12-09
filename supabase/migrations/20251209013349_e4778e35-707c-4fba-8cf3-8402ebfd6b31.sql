-- Create lawyer_services table for custom lawyer services
CREATE TABLE public.lawyer_services (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  service_name TEXT NOT NULL,
  price NUMERIC NOT NULL,
  duration INTEGER DEFAULT 60,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.lawyer_services ENABLE ROW LEVEL SECURITY;

-- Everyone can view active services
CREATE POLICY "Everyone can view active lawyer services"
ON public.lawyer_services
FOR SELECT
USING (is_active = true);

-- Lawyers can manage their own services
CREATE POLICY "Lawyers can manage their own services"
ON public.lawyer_services
FOR ALL
USING (lawyer_id IN (SELECT id FROM lawyers WHERE user_id = auth.uid()));

-- Create trigger for updated_at
CREATE TRIGGER update_lawyer_services_updated_at
BEFORE UPDATE ON public.lawyer_services
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();