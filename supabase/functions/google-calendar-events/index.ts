import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    // Get user from auth header
    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (authError || !user) {
      throw new Error('Invalid authentication');
    }

    // Create a user-context client to call RPC with auth.uid()
    const userSupabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? Deno.env.get('SUPABASE_PUBLISHABLE_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    // Get stored Google tokens for this user using secure function
    const { data: tokenData, error: tokenError } = await userSupabase
      .rpc('get_user_google_token');

    if (tokenError || !tokenData || tokenData.length === 0) {
      return new Response(JSON.stringify({ 
        connected: false, 
        error: 'Google Calendar not connected',
        items: [] 
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const userToken = tokenData[0];

    let accessToken = userToken.access_token;

    // Check if token needs refresh
    if (new Date(userToken.expires_at) <= new Date()) {
      const CLIENT_ID = Deno.env.get('CLIENT_ID');
      const CLIENT_SECRET = Deno.env.get('CLIENT_SECRET');

      const refreshResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: CLIENT_ID!,
          client_secret: CLIENT_SECRET!,
          refresh_token: userToken.refresh_token,
          grant_type: 'refresh_token',
        }),
      });

      const refreshData = await refreshResponse.json();
      accessToken = refreshData.access_token;

      // Update stored token using secure function
      await supabase.rpc('update_encrypted_google_token', {
        p_user_id: user.id,
        p_access_token: refreshData.access_token,
        p_refresh_token: userToken.refresh_token,
        p_expires_at: new Date(Date.now() + refreshData.expires_in * 1000).toISOString(),
        p_google_user_id: userToken.google_user_id,
        p_email: userToken.email,
      });
    }

    const url = new URL(req.url);
    const method = req.method;
    const body = method !== 'GET' ? await req.json() : null;

    let calendarUrl = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
    
    // Handle different operations
    if (url.pathname.includes('/events/')) {
      const eventId = url.pathname.split('/events/')[1];
      calendarUrl += `/${eventId}`;
    }

    // Add query parameters for GET requests
    if (method === 'GET') {
      const params = new URLSearchParams();
      params.append('timeMin', new Date().toISOString());
      params.append('singleEvents', 'true');
      params.append('orderBy', 'startTime');
      params.append('maxResults', '250');
      
      const searchParams = url.searchParams;
      if (searchParams.get('q')) {
        params.append('q', searchParams.get('q')!);
      }
      
      calendarUrl += `?${params.toString()}`;
    }

    // Make request to Google Calendar API
    const response = await fetch(calendarUrl, {
      method,
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(`Google Calendar API error: ${data.error?.message || 'Unknown error'}`);
    }

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: any) {
    console.error('Google Calendar events error:', error);
    return new Response(JSON.stringify({ 
      error: error.message || 'Failed to fetch calendar events' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});