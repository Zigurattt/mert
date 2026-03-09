import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { userId, email } = await req.json();

    if (!userId || !email) {
      return new Response(JSON.stringify({ error: 'userId and email are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    // Generate OTP via DB function
    const { data: otp, error: otpError } = await supabaseAdmin.rpc('generate_admin_otp', {
      p_user_id: userId,
      p_email: email,
    });

    if (otpError) throw otpError;

    // Send email via Resend
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (!resendApiKey) throw new Error('RESEND_API_KEY not configured');

    const emailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Avukatımdan Admin <onboarding@resend.dev>',
        to: [email],
        subject: '🔐 Admin Panel - Doğrulama Kodunuz',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #fff; border-radius: 12px; border: 1px solid #e5e7eb;">
            <div style="text-align: center; margin-bottom: 24px;">
              <div style="background: #1a1a2e; width: 60px; height: 60px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 16px;">
                <span style="font-size: 28px;">🔐</span>
              </div>
              <h1 style="font-size: 22px; font-weight: bold; color: #1a1a2e; margin: 0;">Admin Panel Doğrulama</h1>
              <p style="color: #6b7280; margin-top: 8px; font-size: 14px;">Avukatımdan güvenli giriş</p>
            </div>
            
            <div style="background: #f3f4f6; border-radius: 8px; padding: 24px; text-align: center; margin-bottom: 24px;">
              <p style="font-size: 13px; color: #6b7280; margin: 0 0 12px;">Tek kullanımlık doğrulama kodunuz:</p>
              <div style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #1a1a2e; font-family: monospace;">${otp}</div>
              <p style="font-size: 12px; color: #9ca3af; margin: 12px 0 0;">Bu kod 10 dakika geçerlidir</p>
            </div>
            
            <div style="background: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 12px; margin-bottom: 16px;">
              <p style="font-size: 12px; color: #92400e; margin: 0;">
                ⚠️ Bu kodu kimseyle paylaşmayın. Avukatımdan destek ekibi hiçbir zaman bu kodu istemez.
              </p>
            </div>
            
            <p style="font-size: 12px; color: #9ca3af; text-align: center; margin: 0;">
              Bu e-postayı siz talep etmediyseniz lütfen dikkate almayın.
            </p>
          </div>
        `,
      }),
    });

    if (!emailRes.ok) {
      const errBody = await emailRes.text();
      console.error('Resend error:', errBody);
      // Still return success with OTP for development (remove in production)
      return new Response(JSON.stringify({ 
        success: true, 
        message: 'OTP oluşturuldu (e-posta gönderilemedi)',
        devOtp: otp  // Remove in production
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true, message: 'Doğrulama kodu gönderildi' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Admin OTP error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
