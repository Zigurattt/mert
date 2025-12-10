-- Enable required extensions for scheduled jobs
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Create the cron job to run document-deadline-checker every hour
SELECT cron.schedule(
  'document-deadline-checker-hourly',
  '0 * * * *', -- Every hour at minute 0
  $$
  SELECT net.http_post(
    url := 'https://crlseucbcjeqpgrvlnzl.supabase.co/functions/v1/document-deadline-checker',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNybHNldWNiY2plcXBncnZsbnpsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYyNDExMjcsImV4cCI6MjA3MTgxNzEyN30.khc9PPjphgGH4oO4tW5CDDzujcUXyxahk0tp4fo8jYM"}'::jsonb,
    body := '{}'::jsonb
  ) AS request_id;
  $$
);

-- Also run at specific times for deadline warnings (8 AM and 8 PM)
SELECT cron.schedule(
  'document-deadline-checker-morning',
  '0 8 * * *', -- Every day at 8:00 AM
  $$
  SELECT net.http_post(
    url := 'https://crlseucbcjeqpgrvlnzl.supabase.co/functions/v1/document-deadline-checker',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNybHNldWNiY2plcXBncnZsbnpsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYyNDExMjcsImV4cCI6MjA3MTgxNzEyN30.khc9PPjphgGH4oO4tW5CDDzujcUXyxahk0tp4fo8jYM"}'::jsonb,
    body := '{}'::jsonb
  ) AS request_id;
  $$
);

SELECT cron.schedule(
  'document-deadline-checker-evening',
  '0 20 * * *', -- Every day at 8:00 PM
  $$
  SELECT net.http_post(
    url := 'https://crlseucbcjeqpgrvlnzl.supabase.co/functions/v1/document-deadline-checker',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNybHNldWNiY2plcXBncnZsbnpsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYyNDExMjcsImV4cCI6MjA3MTgxNzEyN30.khc9PPjphgGH4oO4tW5CDDzujcUXyxahk0tp4fo8jYM"}'::jsonb,
    body := '{}'::jsonb
  ) AS request_id;
  $$
);