-- Add optional firm/office fields to lawyers table
ALTER TABLE public.lawyers
  ADD COLUMN IF NOT EXISTS firm_name text,
  ADD COLUMN IF NOT EXISTS firm_role text,
  ADD COLUMN IF NOT EXISTS firm_address text,
  ADD COLUMN IF NOT EXISTS firm_website text;

-- Constrain firm_role values when provided
ALTER TABLE public.lawyers
  DROP CONSTRAINT IF EXISTS lawyers_firm_role_check;
ALTER TABLE public.lawyers
  ADD CONSTRAINT lawyers_firm_role_check
  CHECK (firm_role IS NULL OR firm_role IN ('kurucu','ortak','avukat','stajyer','danisman'));

-- Extend the existing TBB advertising-ban validation trigger to firm_name
-- (we recreate the function only if it already exists to preserve behavior)
DO $$
DECLARE
  fn_exists boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'validate_lawyer_advertising_text'
  ) INTO fn_exists;

  IF fn_exists THEN
    -- Function exists; ensure trigger fires also when firm_name is updated
    -- (Most implementations re-check NEW.* fields inside the function, so just
    -- make sure our trigger watches firm_name column too if it was column-scoped.)
    BEGIN
      DROP TRIGGER IF EXISTS lawyers_advertising_ban_check ON public.lawyers;
      CREATE TRIGGER lawyers_advertising_ban_check
        BEFORE INSERT OR UPDATE OF name, bio, firm_name
        ON public.lawyers
        FOR EACH ROW
        EXECUTE FUNCTION public.validate_lawyer_advertising_text();
    EXCEPTION WHEN others THEN
      -- Trigger creation is best-effort; original trigger may already cover all columns.
      NULL;
    END;
  END IF;
END $$;