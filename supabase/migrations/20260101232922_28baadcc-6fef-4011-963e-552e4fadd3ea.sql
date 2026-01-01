-- Enable pg_cron and pg_net extensions for scheduled edge function calls
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Grant usage on cron schema
GRANT USAGE ON SCHEMA cron TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA cron TO postgres;

-- Schedule notification-scheduler to run every hour
SELECT cron.schedule(
  'notification-scheduler-hourly',
  '0 * * * *', -- every hour at minute 0
  $$
  SELECT net.http_post(
    url := 'https://crlseucbcjeqpgrvlnzl.supabase.co/functions/v1/notification-scheduler',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNybHNldWNiY2plcXBncnZsbnpsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYyNDExMjcsImV4cCI6MjA3MTgxNzEyN30.khc9PPjphgGH4oO4tW5CDDzujcUXyxahk0tp4fo8jYM"}'::jsonb,
    body := concat('{"scheduled_at": "', now(), '"}')::jsonb
  ) AS request_id;
  $$
);