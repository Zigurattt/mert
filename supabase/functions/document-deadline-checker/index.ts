import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@4.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const DOCUMENT_DEADLINE_DAYS = 5;
const DEPOSIT_AMOUNT = 1000;

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const getEmailTemplate = (type: string, data: any) => {
  const baseStyle = `
    <style>
      body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
      .container { max-width: 600px; margin: 0 auto; padding: 20px; }
      .header { background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
      .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
      .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6; }
      .warning-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b; }
      .danger-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444; }
      .success-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #22c55e; }
      .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
    </style>
  `;

  switch (type) {
    case "document_deadline_warning":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
            <h1>⚠️ Belge Yükleme Son Hatırlatma</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.lawyerName}</strong>,</p>
            <p>Aşağıdaki randevu için zorunlu belgelerin yüklenmesi gerekmektedir.</p>
            <div class="warning-box">
              <p><strong>👤 Müvekkil:</strong> ${data.clientName}</p>
              <p><strong>📅 Randevu Tarihi:</strong> ${data.appointmentDate}</p>
              <p><strong>💰 Tutar:</strong> ${data.price} TL</p>
              <p><strong>⏰ Kalan Süre:</strong> ${data.remainingDays} gün</p>
            </div>
            <p style="color: #d97706; font-weight: bold;">
              Belgeler ${DOCUMENT_DEADLINE_DAYS} gün içinde yüklenmezse işlem otomatik olarak iptal edilecek 
              ve müvekkile iade yapılacaktır.
            </p>
            <p>Lütfen panelinizden gerekli UYAP belgelerini yükleyin:</p>
            <ul>
              <li>Vekalet Kaydı</li>
              <li>Tensip Tutanağı veya Dava Açma Belgesi</li>
              <li>Taraf Bilgileri Sorgusu</li>
            </ul>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    
    case "document_deadline_expired_lawyer":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header" style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);">
            <h1>❌ İşlem İptal Edildi - Belge Süresi Doldu</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.lawyerName}</strong>,</p>
            <p>Aşağıdaki randevu için zorunlu belgeler ${DOCUMENT_DEADLINE_DAYS} gün içinde yüklenmediği için işlem otomatik olarak iptal edilmiştir.</p>
            <div class="danger-box">
              <p><strong>👤 Müvekkil:</strong> ${data.clientName}</p>
              <p><strong>📅 Randevu Tarihi:</strong> ${data.appointmentDate}</p>
              <p><strong>💰 Tutar:</strong> ${data.price} TL</p>
            </div>
            <p>Müvekkile ödeme iadesi yapılmıştır.</p>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    
    case "document_deadline_expired_client":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header" style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);">
            <h1>❌ İşlem İptal Edildi</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.clientName}</strong>,</p>
            <p>Aşağıdaki randevunuz için avukat gerekli belgeleri süresi içinde yükleyemediği için işlem iptal edilmiştir.</p>
            <div class="danger-box">
              <p><strong>👨‍⚖️ Avukat:</strong> ${data.lawyerName}</p>
              <p><strong>📅 Randevu Tarihi:</strong> ${data.appointmentDate}</p>
              <p><strong>💰 Tutar:</strong> ${data.price} TL</p>
            </div>
            <div class="success-box">
              <p><strong>💵 İade Bilgisi:</strong></p>
              <p>Ödemiş olduğunuz tutar bakiyenize iade edilmiştir. Başka bir avukata başvurabilirsiniz.</p>
            </div>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    
    case "documents_uploaded_client":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header">
            <h1>📄 Belgeler Yüklendi</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.clientName}</strong>,</p>
            <p>Davanız için avukatınız gerekli belgeleri yüklemiştir.</p>
            <div class="info-box">
              <p><strong>👨‍⚖️ Avukat:</strong> ${data.lawyerName}</p>
              <p><strong>📅 Randevu Tarihi:</strong> ${data.appointmentDate}</p>
            </div>
            <p>Belgeler admin tarafından doğrulandıktan sonra işlem tamamlanacaktır.</p>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    
    case "documents_verified":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header" style="background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);">
            <h1>✅ Belgeler Onaylandı</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.recipientName}</strong>,</p>
            <p>Dava belgeleriniz onaylanmıştır.</p>
            <div class="success-box">
              <p><strong>👤 Müvekkil:</strong> ${data.clientName}</p>
              <p><strong>👨‍⚖️ Avukat:</strong> ${data.lawyerName}</p>
              <p><strong>📅 Randevu Tarihi:</strong> ${data.appointmentDate}</p>
              <p><strong>💰 Tutar:</strong> ${data.price} TL</p>
            </div>
            ${data.isLawyer ? '<p>Ödeme hesabınıza aktarılmıştır.</p>' : ''}
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    
    default:
      return `<p>${data.message}</p>`;
  }
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Starting document deadline check...");
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const now = new Date();
    
    // Get confirmed appointments without verified documents
    const { data: appointments, error: appointmentsError } = await supabase
      .from("appointments")
      .select(`
        id,
        appointment_date,
        start_time,
        price,
        created_at,
        lawyer_id,
        client_id,
        consultation_type,
        documents_verified,
        payment_release_status,
        status
      `)
      .eq("status", "confirmed")
      .eq("documents_verified", false)
      .neq("consultation_type", "danismanlik"); // Skip consultation-only appointments
    
    if (appointmentsError) {
      console.error("Error fetching appointments:", appointmentsError);
      throw appointmentsError;
    }

    console.log(`Found ${appointments?.length || 0} appointments to check`);
    
    const results = {
      warned: 0,
      cancelled: 0,
      errors: [] as string[]
    };

    for (const appointment of appointments || []) {
      try {
        const confirmedDate = new Date(appointment.created_at);
        const daysSinceConfirmed = Math.floor(
          (now.getTime() - confirmedDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        
        console.log(`Appointment ${appointment.id}: ${daysSinceConfirmed} days since confirmed`);

        // Get lawyer and client info
        const { data: lawyer } = await supabase
          .from("lawyers")
          .select("id, name, user_id")
          .eq("id", appointment.lawyer_id)
          .single();

        const { data: client } = await supabase
          .from("clients")
          .select("id, name, email, user_id")
          .eq("id", appointment.client_id)
          .single();

        if (!lawyer || !client) {
          console.log(`Missing lawyer or client for appointment ${appointment.id}`);
          continue;
        }

        const { data: lawyerUser } = await supabase.auth.admin.getUserById(lawyer.user_id);
        const lawyerEmail = lawyerUser?.user?.email;

        const appointmentDate = new Date(appointment.appointment_date).toLocaleDateString("tr-TR", {
          day: "numeric",
          month: "long",
          year: "numeric"
        });

        // Deadline expired - cancel and refund
        if (daysSinceConfirmed >= DOCUMENT_DEADLINE_DAYS) {
          console.log(`Cancelling appointment ${appointment.id} - deadline expired`);
          
          // 1. Cancel appointment
          await supabase
            .from("appointments")
            .update({ status: "cancelled" })
            .eq("id", appointment.id);

          // 2. Refund to client balance (full amount since paid)
          await supabase
            .from("payment_transactions")
            .insert({
              client_id: client.id,
              appointment_id: appointment.id,
              amount: appointment.price,
              transaction_type: "refund",
              status: "completed",
              description: `Belge süresi doldu - Tam iade (${lawyer.name})`,
              metadata: {
                reason: "document_deadline_expired",
                lawyer_id: lawyer.id,
                original_price: appointment.price
              }
            });

          // 3. Create notifications
          await supabase
            .from("notifications")
            .insert([
              {
                user_id: client.user_id,
                title: "İşlem İptal Edildi",
                message: `${lawyer.name} gerekli belgeleri yüklemediği için işlem iptal edildi. ${appointment.price.toLocaleString("tr-TR")} TL iade edildi.`,
                type: "appointment_cancelled",
                related_id: appointment.id,
                related_type: "appointment"
              },
              {
                user_id: lawyer.user_id,
                title: "İşlem İptal Edildi",
                message: `${client.name} ile randevunuz için belgeler yüklenmediği için işlem iptal edildi.`,
                type: "appointment_cancelled",
                related_id: appointment.id,
                related_type: "appointment"
              }
            ]);

          // 4. Send emails
          if (client.email) {
            await resend.emails.send({
              from: "AvukatımDan <noreply@resend.dev>",
              to: [client.email],
              subject: "İşlem İptal Edildi - Belge Süresi Doldu",
              html: getEmailTemplate("document_deadline_expired_client", {
                clientName: client.name,
                lawyerName: lawyer.name,
                appointmentDate,
                price: appointment.price.toLocaleString("tr-TR")
              })
            });
          }

          if (lawyerEmail) {
            await resend.emails.send({
              from: "AvukatımDan <noreply@resend.dev>",
              to: [lawyerEmail],
              subject: "İşlem İptal Edildi - Belge Süresi Doldu",
              html: getEmailTemplate("document_deadline_expired_lawyer", {
                lawyerName: lawyer.name,
                clientName: client.name,
                appointmentDate,
                price: appointment.price.toLocaleString("tr-TR")
              })
            });
          }

          results.cancelled++;
        }
        // 3 days remaining - send warning
        else if (daysSinceConfirmed >= DOCUMENT_DEADLINE_DAYS - 2 && daysSinceConfirmed < DOCUMENT_DEADLINE_DAYS) {
          console.log(`Sending warning for appointment ${appointment.id}`);
          
          const remainingDays = DOCUMENT_DEADLINE_DAYS - daysSinceConfirmed;

          // Create notification for lawyer
          await supabase
            .from("notifications")
            .insert({
              user_id: lawyer.user_id,
              title: "Belge Yükleme Hatırlatması",
              message: `${client.name} ile randevunuz için belge yüklemek için ${remainingDays} gününüz kaldı!`,
              type: "document_reminder",
              related_id: appointment.id,
              related_type: "appointment"
            });

          // Send warning email to lawyer
          if (lawyerEmail) {
            await resend.emails.send({
              from: "AvukatımDan <noreply@resend.dev>",
              to: [lawyerEmail],
              subject: "⚠️ Belge Yükleme Son Hatırlatma",
              html: getEmailTemplate("document_deadline_warning", {
                lawyerName: lawyer.name,
                clientName: client.name,
                appointmentDate,
                price: appointment.price.toLocaleString("tr-TR"),
                remainingDays
              })
            });
          }

          results.warned++;
        }
      } catch (appointmentError) {
        console.error(`Error processing appointment ${appointment.id}:`, appointmentError);
        results.errors.push(`Appointment ${appointment.id}: ${appointmentError}`);
      }
    }

    console.log("Document deadline check completed:", results);

    return new Response(
      JSON.stringify({
        success: true,
        results
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders }
      }
    );
  } catch (error: any) {
    console.error("Error in document-deadline-checker:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders }
      }
    );
  }
};

serve(handler);
