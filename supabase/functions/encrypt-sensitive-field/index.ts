/**
 * Edge Function: encrypt-sensitive-field
 * Hassas alanları (TCKN, pasaport no, telefon, adres) AES-256 ile şifreler
 * ve encrypted_sensitive_data tablosuna kaydeder.
 * 
 * Bu fonksiyon pgcrypto + app.field_encryption_key kullanır.
 * Şifreleme anahtarı hiçbir zaman istemciye gönderilmez.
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

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return new Response(JSON.stringify({ error: 'Authentication required' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const encryptionKey = Deno.env.get('FIELD_ENCRYPTION_KEY');
    if (!encryptionKey) {
      return new Response(JSON.stringify({ error: 'Encryption not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, serviceKey);

    // JWT'den kullanıcıyı doğrula
    const jwt = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(jwt);
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const { operation, record_id, record_type, field_name, plain_value } = body;

    if (!record_id || !record_type || !field_name) {
      return new Response(JSON.stringify({ error: 'record_id, record_type, field_name required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (operation === 'encrypt') {
      if (!plain_value) {
        return new Response(JSON.stringify({ error: 'plain_value required for encryption' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // pgcrypto ile AES-256 şifrele
      const { error: encError } = await supabase.rpc('upsert_encrypted_field', {
        p_record_id: record_id,
        p_record_type: record_type,
        p_field_name: field_name,
        p_plain_value: plain_value,
      });

      // Fallback: pgcrypto key config yoksa manuel olarak şifrele
      if (encError && encError.message.includes('app.field_encryption_key')) {
        // Set config first
        await supabase.rpc('set_config' as any, {
          setting_name: 'app.field_encryption_key',
          new_value: encryptionKey,
          is_local: false,
        });

        await supabase.rpc('upsert_encrypted_field', {
          p_record_id: record_id,
          p_record_type: record_type,
          p_field_name: field_name,
          p_plain_value: plain_value,
        });
      }

      // Audit log
      await supabase.from('encryption_audit_log').insert({
        user_id: user.id,
        operation: 'encrypt',
        record_type,
        record_id,
        field_name,
      });

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    } else if (operation === 'decrypt') {
      // Yetki kontrolü: sadece kendi verisine erişebilir
      const hasAccess = await checkFieldAccess(supabase, user.id, record_id, record_type);
      if (!hasAccess) {
        // IDOR girişim kaydı
        await supabase.from('audit_logs').insert({
          user_id: user.id,
          action: 'unauthorized_decrypt_attempt',
          resource_type: record_type,
          resource_id: record_id,
          metadata: { field_name },
        });
        return new Response(JSON.stringify({ error: 'Access denied' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data, error: decError } = await supabase.rpc('read_encrypted_field', {
        p_record_id: record_id,
        p_record_type: record_type,
        p_field_name: field_name,
      });

      if (decError) {
        console.error('Decrypt error:', decError);
        return new Response(JSON.stringify({ error: 'Decryption failed' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({ success: true, value: data }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    } else {
      return new Response(JSON.stringify({ error: 'Invalid operation. Use encrypt or decrypt' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

  } catch (err) {
    console.error('encrypt-sensitive-field error:', err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

async function checkFieldAccess(
  supabase: any,
  userId: string,
  recordId: string,
  recordType: string
): Promise<boolean> {
  try {
    // Admin her şeye erişebilir
    const { data: isAdmin } = await supabase.rpc('is_admin', { _user_id: userId });
    if (isAdmin) return true;

    switch (recordType) {
      case 'client': {
        const { data } = await supabase
          .from('clients')
          .select('id')
          .eq('id', recordId)
          .eq('user_id', userId)
          .maybeSingle();
        return !!data;
      }
      case 'lawyer': {
        const { data } = await supabase
          .from('lawyers')
          .select('id')
          .eq('id', recordId)
          .eq('user_id', userId)
          .maybeSingle();
        return !!data;
      }
      case 'case_party_info': {
        const { data } = await supabase
          .from('case_party_info')
          .select('appointment_id, appointments(client_id, lawyer_id, clients(user_id), lawyers(user_id))')
          .eq('id', recordId)
          .maybeSingle();

        if (!data) return false;
        const apt = data.appointments;
        const clientUserId = apt?.clients?.user_id;
        const lawyerUserId = apt?.lawyers?.user_id;
        return clientUserId === userId || lawyerUserId === userId;
      }
      default:
        return false;
    }
  } catch {
    return false;
  }
}
