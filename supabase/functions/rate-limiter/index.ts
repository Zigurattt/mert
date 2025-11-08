import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

const RATE_LIMITS: Record<string, RateLimitConfig> = {
  '/send-email-notification': { maxRequests: 10, windowMs: 60000 }, // 10 per minute
  '/google-calendar-events': { maxRequests: 20, windowMs: 60000 }, // 20 per minute
  default: { maxRequests: 30, windowMs: 60000 } // 30 per minute
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { endpoint, userId } = await req.json();
    const clientIp = req.headers.get('x-forwarded-for') || 'unknown';

    // Get rate limit config for endpoint
    const config = RATE_LIMITS[endpoint] || RATE_LIMITS.default;

    // Check rate limit
    const windowStart = new Date(Date.now() - config.windowMs);

    const { data: rateLimitData, error: rateLimitError } = await supabase
      .from('rate_limit_logs')
      .select('request_count')
      .eq('endpoint', endpoint)
      .eq('ip_address', clientIp)
      .gte('window_start', windowStart.toISOString())
      .maybeSingle();

    if (rateLimitError && rateLimitError.code !== 'PGRST116') {
      throw rateLimitError;
    }

    const currentCount = rateLimitData?.request_count || 0;

    if (currentCount >= config.maxRequests) {
      return new Response(
        JSON.stringify({
          error: 'Rate limit exceeded',
          retryAfter: config.windowMs / 1000
        }),
        {
          status: 429,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
            'Retry-After': String(config.windowMs / 1000)
          }
        }
      );
    }

    // Update or insert rate limit log
    if (rateLimitData) {
      await supabase
        .from('rate_limit_logs')
        .update({ request_count: currentCount + 1 })
        .eq('endpoint', endpoint)
        .eq('ip_address', clientIp)
        .gte('window_start', windowStart.toISOString());
    } else {
      await supabase
        .from('rate_limit_logs')
        .insert({
          user_id: userId,
          ip_address: clientIp,
          endpoint,
          request_count: 1,
          window_start: new Date().toISOString()
        });
    }

    return new Response(
      JSON.stringify({ allowed: true }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      }
    );
  } catch (error) {
    console.error('Rate limiter error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      }
    );
  }
});
