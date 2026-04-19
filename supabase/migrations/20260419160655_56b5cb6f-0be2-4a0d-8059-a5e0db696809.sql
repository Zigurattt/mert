-- Schedule weekly payout aggregation every Friday at 14:00 UTC
SELECT cron.schedule(
  'build-weekly-payouts-friday',
  '0 14 * * 5',
  $$
  SELECT net.http_post(
    url := 'https://crlseucbcjeqpgrvlnzl.supabase.co/functions/v1/build-weekly-payouts',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNybHNldWNiY2plcXBncnZsbnpsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYyNDExMjcsImV4cCI6MjA3MTgxNzEyN30.khc9PPjphgGH4oO4tW5CDDzujcUXyxahk0tp4fo8jYM"}'::jsonb,
    body := jsonb_build_object('trigger', 'cron_friday', 'time', now())
  ) AS request_id;
  $$
);