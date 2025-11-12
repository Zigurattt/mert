-- Create notifications table
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  related_id UUID,
  related_type TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for notifications
CREATE POLICY "Users can view their own notifications"
  ON public.notifications
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications"
  ON public.notifications
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert notifications"
  ON public.notifications
  FOR INSERT
  WITH CHECK (true);

-- Create case timeline table
CREATE TABLE public.case_timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_listing_id UUID NOT NULL REFERENCES public.case_listings(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  created_by UUID,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.case_timeline ENABLE ROW LEVEL SECURITY;

-- RLS Policies for case timeline
CREATE POLICY "Clients can view timeline for their cases"
  ON public.case_timeline
  FOR SELECT
  USING (
    case_listing_id IN (
      SELECT id FROM case_listings 
      WHERE client_id IN (
        SELECT id FROM clients WHERE user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Lawyers can view timeline for assigned cases"
  ON public.case_timeline
  FOR SELECT
  USING (
    case_listing_id IN (
      SELECT id FROM case_listings 
      WHERE lawyer_id IN (
        SELECT id FROM lawyers WHERE user_id = auth.uid()
      )
    )
  );

CREATE POLICY "System can insert timeline events"
  ON public.case_timeline
  FOR INSERT
  WITH CHECK (true);

-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;

-- Create function to log case timeline events
CREATE OR REPLACE FUNCTION log_case_timeline_event()
RETURNS TRIGGER AS $$
BEGIN
  -- Log status changes
  IF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO case_timeline (case_listing_id, event_type, title, description, created_by)
    VALUES (
      NEW.id,
      'status_change',
      'Durum Değişti',
      'Durum ' || OLD.status || ' den ' || NEW.status || ' olarak değiştirildi',
      auth.uid()
    );
  END IF;
  
  -- Log lawyer assignment
  IF TG_OP = 'UPDATE' AND OLD.lawyer_id IS DISTINCT FROM NEW.lawyer_id AND NEW.lawyer_id IS NOT NULL THEN
    INSERT INTO case_timeline (case_listing_id, event_type, title, description, created_by)
    VALUES (
      NEW.id,
      'lawyer_assigned',
      'Avukat Atandı',
      'Davaya avukat atandı',
      auth.uid()
    );
  END IF;
  
  -- Log case creation
  IF TG_OP = 'INSERT' THEN
    INSERT INTO case_timeline (case_listing_id, event_type, title, description, created_by)
    VALUES (
      NEW.id,
      'case_created',
      'Dava Oluşturuldu',
      'Yeni dava kaydı oluşturuldu',
      NEW.client_id
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for case timeline
DROP TRIGGER IF EXISTS case_timeline_trigger ON case_listings;
CREATE TRIGGER case_timeline_trigger
  AFTER INSERT OR UPDATE ON case_listings
  FOR EACH ROW
  EXECUTE FUNCTION log_case_timeline_event();

-- Create function to send notifications on case updates
CREATE OR REPLACE FUNCTION notify_case_updates()
RETURNS TRIGGER AS $$
BEGIN
  -- Notify client on status change
  IF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO notifications (user_id, title, message, type, related_id, related_type)
    SELECT 
      c.user_id,
      'Dava Durumu Güncellendi',
      'Davanızın durumu ' || NEW.status || ' olarak güncellendi',
      'case_update',
      NEW.id,
      'case_listing'
    FROM clients c
    WHERE c.id = NEW.client_id;
  END IF;
  
  -- Notify lawyer on assignment
  IF TG_OP = 'UPDATE' AND OLD.lawyer_id IS DISTINCT FROM NEW.lawyer_id AND NEW.lawyer_id IS NOT NULL THEN
    INSERT INTO notifications (user_id, title, message, type, related_id, related_type)
    SELECT 
      l.user_id,
      'Yeni Dava Atandı',
      'Size yeni bir dava atandı',
      'case_assigned',
      NEW.id,
      'case_listing'
    FROM lawyers l
    WHERE l.id = NEW.lawyer_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for notifications
DROP TRIGGER IF EXISTS case_notification_trigger ON case_listings;
CREATE TRIGGER case_notification_trigger
  AFTER INSERT OR UPDATE ON case_listings
  FOR EACH ROW
  EXECUTE FUNCTION notify_case_updates();