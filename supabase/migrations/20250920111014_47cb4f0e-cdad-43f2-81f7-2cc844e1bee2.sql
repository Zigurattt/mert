-- Create user settings table for personalized preferences
CREATE TABLE public.user_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  theme TEXT NOT NULL DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system')),
  language TEXT NOT NULL DEFAULT 'tr' CHECK (language IN ('tr', 'en')),
  notifications JSONB NOT NULL DEFAULT '{"email":true,"sms":false,"push":true,"appointments":true,"applications":true,"payments":true}',
  privacy JSONB NOT NULL DEFAULT '{"profileVisibility":"professional","showPhone":true,"showEmail":false,"showLocation":true}',
  calendar JSONB NOT NULL DEFAULT '{"defaultView":"month","workingHours":{"start":"09:00","end":"18:00"},"timezone":"Europe/Istanbul"}',
  sound JSONB NOT NULL DEFAULT '{"enabled":true,"volume":50}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can manage their own settings"
ON public.user_settings
FOR ALL
USING (auth.uid()::text = user_id::text);

-- Create lawyer specific settings table
CREATE TABLE public.lawyer_schedule_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lawyer_id UUID NOT NULL,
  working_hours JSONB NOT NULL DEFAULT '{"start":"09:00","end":"18:00"}',
  available_days TEXT[] NOT NULL DEFAULT ARRAY['monday','tuesday','wednesday','thursday','friday'],
  consultation_types TEXT[] NOT NULL DEFAULT ARRAY['online','office'],
  default_meeting_duration INTEGER NOT NULL DEFAULT 60,
  buffer_time INTEGER NOT NULL DEFAULT 15,
  auto_accept_appointments BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(lawyer_id)
);

-- Enable RLS
ALTER TABLE public.lawyer_schedule_settings ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for lawyer settings
CREATE POLICY "Lawyers can manage their own schedule settings"
ON public.lawyer_schedule_settings
FOR ALL
USING (lawyer_id IN (
  SELECT lawyers.id 
  FROM lawyers 
  WHERE lawyers.user_id = auth.uid()
));

-- Create updated_at trigger for user_settings
CREATE TRIGGER update_user_settings_updated_at
BEFORE UPDATE ON public.user_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create updated_at trigger for lawyer_schedule_settings
CREATE TRIGGER update_lawyer_schedule_settings_updated_at
BEFORE UPDATE ON public.lawyer_schedule_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();