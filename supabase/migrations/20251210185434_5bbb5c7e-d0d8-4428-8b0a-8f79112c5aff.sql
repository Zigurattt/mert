-- Fix search_path for update_client_balance function
CREATE OR REPLACE FUNCTION public.update_client_balance()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'completed' THEN
        IF NEW.transaction_type = 'deposit' OR NEW.transaction_type = 'refund' THEN
            -- Bakiyeye ekle
            INSERT INTO public.client_balances (client_id, balance)
            VALUES (NEW.client_id, NEW.amount)
            ON CONFLICT (client_id)
            DO UPDATE SET balance = client_balances.balance + NEW.amount, updated_at = now();
        ELSIF NEW.transaction_type = 'session_payment' OR NEW.transaction_type = 'withdrawal' THEN
            -- Bakiyeden düş
            UPDATE public.client_balances 
            SET balance = balance - NEW.amount, updated_at = now()
            WHERE client_id = NEW.client_id;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

-- Fix search_path for log_case_timeline_event function
CREATE OR REPLACE FUNCTION public.log_case_timeline_event()
RETURNS TRIGGER AS $$
BEGIN
  -- Log status changes
  IF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.case_timeline (case_listing_id, event_type, title, description, created_by)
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
    INSERT INTO public.case_timeline (case_listing_id, event_type, title, description, created_by)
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
    INSERT INTO public.case_timeline (case_listing_id, event_type, title, description, created_by)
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
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

-- Fix search_path for notify_case_updates function
CREATE OR REPLACE FUNCTION public.notify_case_updates()
RETURNS TRIGGER AS $$
BEGIN
  -- Notify client on status change
  IF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
    SELECT 
      c.user_id,
      'Dava Durumu Güncellendi',
      'Davanızın durumu ' || NEW.status || ' olarak güncellendi',
      'case_update',
      NEW.id,
      'case_listing'
    FROM public.clients c
    WHERE c.id = NEW.client_id;
  END IF;
  
  -- Notify lawyer on assignment
  IF TG_OP = 'UPDATE' AND OLD.lawyer_id IS DISTINCT FROM NEW.lawyer_id AND NEW.lawyer_id IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
    SELECT 
      l.user_id,
      'Yeni Dava Atandı',
      'Size yeni bir dava atandı',
      'case_assigned',
      NEW.id,
      'case_listing'
    FROM public.lawyers l
    WHERE l.id = NEW.lawyer_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';