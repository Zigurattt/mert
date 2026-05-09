
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Önceki kayıt varsa kaldır
DO $$
BEGIN
  PERFORM cron.unschedule('precedent-warm-nightly');
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

SELECT cron.schedule(
  'precedent-warm-nightly',
  '15 0 * * *',  -- her gün 00:15 UTC = 03:15 TRT
  $$
  SELECT net.http_post(
    url := 'https://crlseucbcjeqpgrvlnzl.supabase.co/functions/v1/precedent-warm',
    headers := '{"Content-Type":"application/json","apikey":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNybHNldWNiY2plcXBncnZsbnpsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYyNDExMjcsImV4cCI6MjA3MTgxNzEyN30.khc9PPjphgGH4oO4tW5CDDzujcUXyxahk0tp4fo8jYM","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNybHNldWNiY2plcXBncnZsbnpsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYyNDExMjcsImV4cCI6MjA3MTgxNzEyN30.khc9PPjphgGH4oO4tW5CDDzujcUXyxahk0tp4fo8jYM"}'::jsonb,
    body := jsonb_build_object('source', 'cron', 'time', now())
  );
  $$
);
