
CREATE TABLE IF NOT EXISTS public.precedent_warm_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  triggered_by text NOT NULL,
  total int NOT NULL DEFAULT 0,
  ok_count int NOT NULL DEFAULT 0,
  failed_count int NOT NULL DEFAULT 0,
  duration_ms int NOT NULL DEFAULT 0,
  details jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS precedent_warm_runs_created_at_idx
  ON public.precedent_warm_runs (created_at DESC);

ALTER TABLE public.precedent_warm_runs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admins_read_warm_runs" ON public.precedent_warm_runs;
CREATE POLICY "admins_read_warm_runs"
  ON public.precedent_warm_runs FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Cron işini x-cron-secret header'ıyla yeniden tanımla
DO $$
BEGIN
  PERFORM cron.unschedule('precedent-warm-nightly');
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

SELECT cron.schedule(
  'precedent-warm-nightly',
  '15 0 * * *',
  $cron$
  SELECT net.http_post(
    url := 'https://crlseucbcjeqpgrvlnzl.supabase.co/functions/v1/precedent-warm',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'apikey', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNybHNldWNiY2plcXBncnZsbnpsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYyNDExMjcsImV4cCI6MjA3MTgxNzEyN30.khc9PPjphgGH4oO4tW5CDDzujcUXyxahk0tp4fo8jYM',
      'x-cron-secret', current_setting('app.cron_secret', true)
    ),
    body := jsonb_build_object('source', 'cron', 'time', now())
  );
  $cron$
);
