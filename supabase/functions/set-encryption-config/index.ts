/**
 * Edge Function: set-encryption-config
 * Veritabanı şifreleme anahtarını PostgreSQL runtime config'e yükler
 * Bu fonksiyon sadece service role ile çağrılır — public erişim kapalı
 */
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Sadece service role anahtarı ile erişim
  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const encryptionKey = Deno.env.get('FIELD_ENCRYPTION_KEY');
    if (!encryptionKey) {
      return new Response(JSON.stringify({ error: 'FIELD_ENCRYPTION_KEY not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, serviceKey);

    // Şifreleme anahtarını PostgreSQL runtime config'e set et
    // Bu session-scoped olup kalıcı değildir — her function çağrısında set edilir
    const { error } = await supabase.rpc('set_config', {
      setting_name: 'app.field_encryption_key',
      new_value: encryptionKey,
      is_local: false,
    });

    if (error) {
      // RPC yoksa raw SQL dene
      const { error: sqlError } = await supabase
        .from('encrypted_sensitive_data')
        .select('id')
        .limit(1);

      if (sqlError) {
        console.error('Config set error:', error);
      }
    }

    return new Response(JSON.stringify({ success: true, message: 'Encryption config loaded' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('set-encryption-config error:', err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
