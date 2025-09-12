-- Create case listings table for clients to post legal cases
CREATE TABLE public.case_listings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  specialization TEXT NOT NULL,
  budget NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  lawyer_id UUID NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + interval '30 days')
);

-- Enable Row Level Security
ALTER TABLE public.case_listings ENABLE ROW LEVEL SECURITY;

-- Create policies for case listings
CREATE POLICY "Clients can view all active case listings" 
ON public.case_listings 
FOR SELECT 
USING (status = 'active' OR client_id IN (SELECT clients.id FROM clients WHERE clients.user_id = auth.uid()));

CREATE POLICY "Clients can create their own case listings" 
ON public.case_listings 
FOR INSERT 
WITH CHECK (client_id IN (SELECT clients.id FROM clients WHERE clients.user_id = auth.uid()));

CREATE POLICY "Clients can update their own case listings" 
ON public.case_listings 
FOR UPDATE 
USING (client_id IN (SELECT clients.id FROM clients WHERE clients.user_id = auth.uid()));

CREATE POLICY "Lawyers can view active case listings" 
ON public.case_listings 
FOR SELECT 
USING (status = 'active');

CREATE POLICY "Lawyers can update case listings they accept" 
ON public.case_listings 
FOR UPDATE 
USING (lawyer_id IN (SELECT lawyers.id FROM lawyers WHERE lawyers.user_id = auth.uid()));

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_case_listings_updated_at
BEFORE UPDATE ON public.case_listings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create minimum prices table for different specializations
CREATE TABLE public.specialization_min_prices (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  specialization TEXT NOT NULL UNIQUE,
  min_price NUMERIC NOT NULL DEFAULT 500,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for minimum prices
ALTER TABLE public.specialization_min_prices ENABLE ROW LEVEL SECURITY;

-- Create policy for viewing minimum prices
CREATE POLICY "Everyone can view minimum prices" 
ON public.specialization_min_prices 
FOR SELECT 
USING (true);

-- Insert default minimum prices for specializations
INSERT INTO public.specialization_min_prices (specialization, min_price) VALUES
('Ceza Hukuku', 1000),
('Medeni Hukuk', 800),
('Ticaret Hukuku', 1200),
('İş Hukuku', 700),
('Aile Hukuku', 600),
('Miras Hukuku', 900),
('Gayrimenkul Hukuku', 1100),
('İdare Hukuku', 1000),
('Vergi Hukuku', 1300),
('İcra İflas Hukuku', 800),
('Sigorta Hukuku', 900),
('Ulaştırma Hukuku', 750),
('Enerji Hukuku', 1400),
('Çevre Hukuku', 1100),
('Sağlık Hukuku', 1000),
('Spor Hukuku', 800),
('Telif Hukuku', 1200),
('Patent Hukuku', 1500),
('Marka Hukuku', 1000),
('Rekabet Hukuku', 1300);

-- Create function to check daily listing limit
CREATE OR REPLACE FUNCTION public.check_daily_listing_limit(client_uuid UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Check if client has already created a listing today
  RETURN NOT EXISTS (
    SELECT 1 
    FROM public.case_listings 
    WHERE client_id = client_uuid 
    AND DATE(created_at) = CURRENT_DATE
  );
END;
$$;

-- Create case applications table for lawyer applications
CREATE TABLE public.case_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_listing_id UUID NOT NULL,
  lawyer_id UUID NOT NULL,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(case_listing_id, lawyer_id)
);

-- Enable RLS for case applications
ALTER TABLE public.case_applications ENABLE ROW LEVEL SECURITY;

-- Create policies for case applications
CREATE POLICY "Lawyers can create applications for cases" 
ON public.case_applications 
FOR INSERT 
WITH CHECK (lawyer_id IN (SELECT lawyers.id FROM lawyers WHERE lawyers.user_id = auth.uid()));

CREATE POLICY "Lawyers can view their own applications" 
ON public.case_applications 
FOR SELECT 
USING (lawyer_id IN (SELECT lawyers.id FROM lawyers WHERE lawyers.user_id = auth.uid()));

CREATE POLICY "Clients can view applications for their cases" 
ON public.case_applications 
FOR SELECT 
USING (case_listing_id IN (
  SELECT case_listings.id 
  FROM case_listings 
  JOIN clients ON case_listings.client_id = clients.id 
  WHERE clients.user_id = auth.uid()
));

CREATE POLICY "Clients can update applications for their cases" 
ON public.case_applications 
FOR UPDATE 
USING (case_listing_id IN (
  SELECT case_listings.id 
  FROM case_listings 
  JOIN clients ON case_listings.client_id = clients.id 
  WHERE clients.user_id = auth.uid()
));

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_case_applications_updated_at
BEFORE UPDATE ON public.case_applications
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();