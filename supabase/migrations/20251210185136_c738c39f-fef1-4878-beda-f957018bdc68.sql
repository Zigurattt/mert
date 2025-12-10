-- Müvekkil bakiye tablosu
CREATE TABLE public.client_balances (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    balance NUMERIC NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(client_id)
);

-- Depozito/Ödeme işlemleri tablosu
CREATE TABLE public.payment_transactions (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    appointment_id UUID REFERENCES public.appointments(id) ON DELETE SET NULL,
    amount NUMERIC NOT NULL,
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('deposit', 'session_payment', 'refund', 'withdrawal')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
    description TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Avukat ret limitleri tablosu (aylık 3 ret hakkı)
CREATE TABLE public.lawyer_rejection_limits (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
    month_year TEXT NOT NULL, -- Format: "2024-01"
    rejection_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(lawyer_id, month_year)
);

-- RLS etkinleştir
ALTER TABLE public.client_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lawyer_rejection_limits ENABLE ROW LEVEL SECURITY;

-- Client Balances RLS Policies
CREATE POLICY "Clients can view their own balance"
ON public.client_balances FOR SELECT
USING (client_id IN (SELECT id FROM public.clients WHERE user_id = auth.uid()));

CREATE POLICY "System can manage balances"
ON public.client_balances FOR ALL
USING (true)
WITH CHECK (true);

-- Payment Transactions RLS Policies
CREATE POLICY "Clients can view their own transactions"
ON public.payment_transactions FOR SELECT
USING (client_id IN (SELECT id FROM public.clients WHERE user_id = auth.uid()));

CREATE POLICY "Lawyers can view transactions for their appointments"
ON public.payment_transactions FOR SELECT
USING (appointment_id IN (
    SELECT id FROM public.appointments 
    WHERE lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
));

CREATE POLICY "System can manage transactions"
ON public.payment_transactions FOR ALL
USING (true)
WITH CHECK (true);

-- Lawyer Rejection Limits RLS Policies
CREATE POLICY "Lawyers can view their own rejection limits"
ON public.lawyer_rejection_limits FOR SELECT
USING (lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid()));

CREATE POLICY "System can manage rejection limits"
ON public.lawyer_rejection_limits FOR ALL
USING (true)
WITH CHECK (true);

-- Depozito sabiti (1000 TL)
-- Bu değeri uygulama kodunda kullanacağız

-- Bakiye güncelleme trigger fonksiyonu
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
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger oluştur
CREATE TRIGGER on_payment_transaction_complete
    AFTER INSERT OR UPDATE ON public.payment_transactions
    FOR EACH ROW
    EXECUTE FUNCTION public.update_client_balance();

-- Avukat ret sayısı kontrolü fonksiyonu
CREATE OR REPLACE FUNCTION public.check_lawyer_rejection_limit(p_lawyer_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    v_count INTEGER;
    v_month_year TEXT;
BEGIN
    v_month_year := to_char(now(), 'YYYY-MM');
    
    SELECT rejection_count INTO v_count
    FROM public.lawyer_rejection_limits
    WHERE lawyer_id = p_lawyer_id AND month_year = v_month_year;
    
    IF v_count IS NULL THEN
        RETURN TRUE; -- Henüz ret yok
    END IF;
    
    RETURN v_count < 3; -- 3'ten az ise ret yapabilir
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Avukat ret kaydı fonksiyonu
CREATE OR REPLACE FUNCTION public.record_lawyer_rejection(p_lawyer_id UUID)
RETURNS INTEGER AS $$
DECLARE
    v_month_year TEXT;
    v_new_count INTEGER;
BEGIN
    v_month_year := to_char(now(), 'YYYY-MM');
    
    INSERT INTO public.lawyer_rejection_limits (lawyer_id, month_year, rejection_count)
    VALUES (p_lawyer_id, v_month_year, 1)
    ON CONFLICT (lawyer_id, month_year)
    DO UPDATE SET rejection_count = lawyer_rejection_limits.rejection_count + 1, updated_at = now()
    RETURNING rejection_count INTO v_new_count;
    
    RETURN v_new_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Updated at trigger for new tables
CREATE TRIGGER update_client_balances_updated_at
    BEFORE UPDATE ON public.client_balances
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_payment_transactions_updated_at
    BEFORE UPDATE ON public.payment_transactions
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_lawyer_rejection_limits_updated_at
    BEFORE UPDATE ON public.lawyer_rejection_limits
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();