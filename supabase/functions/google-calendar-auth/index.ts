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
    const { code, state } = await req.json();
    
    const CLIENT_ID = Deno.env.get('CLIENT_ID');
    const CLIENT_SECRET = Deno.env.get('CLIENT_SECRET');
    
    if (!CLIENT_ID || !CLIENT_SECRET) {
      throw new Error('Google OAuth credentials not configured');
    }

    // Exchange authorization code for access token
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        code,
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uri: `${new URL(req.url).origin}/auth/callback`,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenResponse.json();
    
    if (!tokenResponse.ok) {
      throw new Error(`Token exchange failed: ${tokenData.error_description}`);
    }

    // Get user info from Google
    const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`,
      },
    });

    const userData = await userResponse.json();

    // Initialize Supabase client
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Store tokens securely using encrypted functions
    const { data, error } = await supabase.rpc('insert_encrypted_google_token', {
      p_user_id: state, // Assuming state contains user ID
      p_access_token: tokenData.access_token,
      p_refresh_token: tokenData.refresh_token,
      p_expires_at: new Date(Date.now() + tokenData.expires_in * 1000).toISOString(),
      p_google_user_id: userData.id,
      p_email: userData.email,
    });

    // Try to update if insert fails (token already exists)
    if (error && error.code === '23505') { // Unique violation
      const { error: updateError } = await supabase.rpc('update_encrypted_google_token', {
        p_user_id: state,
        p_access_token: tokenData.access_token,
        p_refresh_token: tokenData.refresh_token,
        p_expires_at: new Date(Date.now() + tokenData.expires_in * 1000).toISOString(),
        p_google_user_id: userData.id,
        p_email: userData.email,
      });
      
      if (updateError) {
        console.error('Error updating tokens:', updateError);
        throw new Error('Failed to store authentication tokens');
      }
    } else if (error) {
      console.error('Error storing tokens:', error);
      throw new Error('Failed to store authentication tokens');
    }

    return new Response(JSON.stringify({ 
      success: true, 
      user: userData,
      expires_in: tokenData.expires_in 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: any) {
    console.error('Google Calendar auth error:', error);
    return new Response(JSON.stringify({ 
      error: error.message || 'Authentication failed' 
    }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});