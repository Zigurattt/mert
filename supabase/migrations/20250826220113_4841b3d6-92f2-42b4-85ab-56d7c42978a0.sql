-- Create lawyers table for lawyer profiles
CREATE TABLE public.lawyers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  name TEXT NOT NULL,
  specialization TEXT NOT NULL,
  experience INTEGER NOT NULL,
  location TEXT NOT NULL,
  bar_association TEXT NOT NULL,
  university TEXT NOT NULL,
  completed_cases INTEGER DEFAULT 0,
  price DECIMAL(10,2) NOT NULL,
  consultation_type TEXT NOT NULL,
  profile_image TEXT,
  bio TEXT,
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'busy', 'offline')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create clients table for client profiles
CREATE TABLE public.clients (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create lawyer availability table
CREATE TABLE public.lawyer_availability (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(lawyer_id, date, start_time)
);

-- Create appointments table
CREATE TABLE public.appointments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  appointment_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  consultation_type TEXT NOT NULL,
  notes TEXT,
  price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.lawyers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lawyer_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- Create policies for lawyers table
CREATE POLICY "Lawyers can view all lawyer profiles" 
ON public.lawyers 
FOR SELECT 
USING (true);

CREATE POLICY "Lawyers can update their own profile" 
ON public.lawyers 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Lawyers can insert their own profile" 
ON public.lawyers 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create policies for clients table
CREATE POLICY "Clients can view their own profile" 
ON public.clients 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Clients can update their own profile" 
ON public.clients 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Clients can insert their own profile" 
ON public.clients 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create policies for lawyer availability
CREATE POLICY "Everyone can view lawyer availability" 
ON public.lawyer_availability 
FOR SELECT 
USING (true);

CREATE POLICY "Lawyers can manage their own availability" 
ON public.lawyer_availability 
FOR ALL 
USING (
  lawyer_id IN (
    SELECT id FROM public.lawyers WHERE user_id = auth.uid()
  )
);

-- Create policies for appointments
CREATE POLICY "Clients can view their own appointments" 
ON public.appointments 
FOR SELECT 
USING (
  client_id IN (
    SELECT id FROM public.clients WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Lawyers can view their appointments" 
ON public.appointments 
FOR SELECT 
USING (
  lawyer_id IN (
    SELECT id FROM public.lawyers WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Clients can create appointments" 
ON public.appointments 
FOR INSERT 
WITH CHECK (
  client_id IN (
    SELECT id FROM public.clients WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Lawyers can update their appointments" 
ON public.appointments 
FOR UPDATE 
USING (
  lawyer_id IN (
    SELECT id FROM public.lawyers WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Clients can update their own appointments" 
ON public.appointments 
FOR UPDATE 
USING (
  client_id IN (
    SELECT id FROM public.clients WHERE user_id = auth.uid()
  )
);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_lawyers_updated_at
BEFORE UPDATE ON public.lawyers
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_clients_updated_at
BEFORE UPDATE ON public.clients
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_lawyer_availability_updated_at
BEFORE UPDATE ON public.lawyer_availability
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at
BEFORE UPDATE ON public.appointments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();