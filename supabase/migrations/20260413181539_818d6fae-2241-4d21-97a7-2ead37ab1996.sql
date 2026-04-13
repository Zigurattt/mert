
-- Update calculate_installment_fees: remove EFT exception, always apply 2.5%
CREATE OR REPLACE FUNCTION public.calculate_installment_fees(p_lawyer_net numeric, p_payment_method text DEFAULT 'credit_card'::text)
 RETURNS TABLE(lawyer_net_amount numeric, lawyer_gross_amount numeric, lawyer_platform_fee numeric, client_platform_fee numeric, subtotal numeric, bank_fee numeric, grand_total numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_lawyer_gross  NUMERIC;
  v_lawyer_fee    NUMERIC;
  v_client_fee    NUMERIC;
  v_subtotal      NUMERIC;
  v_bank_fee      NUMERIC;
  v_grand_total   NUMERIC;
BEGIN
  v_lawyer_gross  := ROUND(p_lawyer_net / 0.94, 2);
  v_lawyer_fee    := ROUND(v_lawyer_gross - p_lawyer_net, 2);
  v_client_fee    := ROUND(v_lawyer_gross * 0.06, 2);
  v_subtotal      := ROUND(v_lawyer_gross + v_client_fee, 2);
  -- Always apply 2.5% transaction fee regardless of payment method
  v_grand_total   := ROUND(v_subtotal / 0.975, 2);
  v_bank_fee      := ROUND(v_grand_total - v_subtotal, 2);
  RETURN QUERY SELECT p_lawyer_net, v_lawyer_gross, v_lawyer_fee, v_client_fee, v_subtotal, v_bank_fee, v_grand_total;
END;
$function$;
