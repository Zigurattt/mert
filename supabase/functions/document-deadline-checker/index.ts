import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@4.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Deadlines in hours
const DEADLINES = {
  LAWYER_RESPONSE: 48,        // 48 hours for lawyer to accept/reject
  CLIENT_PAYMENT: 72,         // 72 hours for client to pay remaining
  DOCUMENT_UPLOAD: 120,       // 5 days (120 hours) for lawyer to upload documents
  ADMIN_APPROVAL: 72,         // 3 days (72 hours) for admin to approve
  DOCUMENT_CORRECTION: 48,    // 48 hours for lawyer to fix rejected documents
};

const DEPOSIT_AMOUNT = 1000;
const CLIENT_PENALTY_PERCENT = 50; // 50% of deposit if client doesn't pay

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

  const templates: Record<string, string> = {
    // Lawyer response deadline warning
    lawyer_response_warning: `
      ${baseStyle}
      <div class="container">
        <div class="header" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
          <h1>⏰ Randevu Talebi Bekliyor</h1>
        </div>
        <div class="content">
          <p>Sayın <strong>${data.lawyerName}</strong>,</p>
          <p>Bir müvekkil sizden hizmet talep etti ve yanıtınızı bekliyor.</p>
          <div class="warning-box">
            <p><strong>👤 Müvekkil:</strong> ${data.clientName}</p>
            <p><strong>📅 Randevu Tarihi:</strong> ${data.appointmentDate}</p>
            <p><strong>💰 Tutar:</strong> ${data.price} TL</p>
            <p><strong>⏰ Kalan Süre:</strong> ${data.remainingHours} saat</p>
          </div>
          <p style="color: #d97706; font-weight: bold;">
            ${DEADLINES.LAWYER_RESPONSE} saat içinde yanıt vermezseniz talep otomatik olarak reddedilecek 
            ve depozitoları iade edilecektir.
          </p>
          <div class="footer">
            <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
          </div>
        </div>
      </div>
    `,

    // Lawyer didn't respond - client refund
    lawyer_no_response_client: `
      ${baseStyle}
      <div class="container">
        <div class="header" style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);">
          <h1>❌ Randevu İptal Edildi</h1>
        </div>
        <div class="content">
          <p>Sayın <strong>${data.clientName}</strong>,</p>
          <p>Avukat ${data.lawyerName} randevu talebinize süresi içinde yanıt vermediği için işlem iptal edilmiştir.</p>
          <div class="success-box">
            <p><strong>💵 İade Bilgisi:</strong></p>
            <p>Ödemiş olduğunuz ${DEPOSIT_AMOUNT.toLocaleString("tr-TR")} TL depozito bakiyenize tam olarak iade edilmiştir.</p>
          </div>
          <p>Başka bir avukata başvurabilirsiniz.</p>
          <div class="footer">
            <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
          </div>
        </div>
      </div>
    `,

    // Client payment deadline warning
    client_payment_warning: `
      ${baseStyle}
      <div class="container">
        <div class="header" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
          <h1>⏰ Ödeme Bekleniyor</h1>
        </div>
        <div class="content">
          <p>Sayın <strong>${data.clientName}</strong>,</p>
          <p>Avukatınız randevunuzu kabul etti. Kalan ödemeyi yapmanız gerekmektedir.</p>
          <div class="warning-box">
            <p><strong>👨‍⚖️ Avukat:</strong> ${data.lawyerName}</p>
            <p><strong>📅 Randevu Tarihi:</strong> ${data.appointmentDate}</p>
            <p><strong>💰 Kalan Ödeme:</strong> ${data.remainingAmount} TL</p>
            <p><strong>⏰ Kalan Süre:</strong> ${data.remainingHours} saat</p>
          </div>
          <p style="color: #d97706; font-weight: bold;">
            ${DEADLINES.CLIENT_PAYMENT} saat içinde ödeme yapmazsanız randevu iptal edilecek 
            ve depozitonuzun %${CLIENT_PENALTY_PERCENT}'si ceza olarak kesilecektir.
          </p>
          <div class="footer">
            <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
          </div>
        </div>
      </div>
    `,

    // Client didn't pay - penalty applied
    client_payment_expired: `
      ${baseStyle}
      <div class="container">
        <div class="header" style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);">
          <h1>❌ Randevu İptal Edildi - Ödeme Yapılmadı</h1>
        </div>
        <div class="content">
          <p>Sayın <strong>${data.clientName}</strong>,</p>
          <p>Kalan ödemeyi süresi içinde yapmadığınız için randevunuz iptal edilmiştir.</p>
          <div class="danger-box">
            <p><strong>👨‍⚖️ Avukat:</strong> ${data.lawyerName}</p>
            <p><strong>📅 Randevu Tarihi:</strong> ${data.appointmentDate}</p>
            <p><strong>❌ Ceza:</strong> ${data.penaltyAmount} TL (depozitonuzdan kesildi)</p>
            <p><strong>💵 İade:</strong> ${data.refundAmount} TL bakiyenize iade edildi</p>
          </div>
          <p>Avukatın zamanını ayırdığı için ceza uygulanmıştır.</p>
          <div class="footer">
            <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
          </div>
        </div>
      </div>
    `,

    // Client didn't pay - lawyer notification
    client_payment_expired_lawyer: `
      ${baseStyle}
      <div class="container">
        <div class="header" style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);">
          <h1>❌ Randevu İptal Edildi</h1>
        </div>
        <div class="content">
          <p>Sayın <strong>${data.lawyerName}</strong>,</p>
          <p>Müvekkil ${data.clientName} kalan ödemeyi süresi içinde yapmadığı için randevu iptal edilmiştir.</p>
          <div class="info-box">
            <p>Müvekkilden ceza kesilmiş ve size tazminat olarak ${data.compensationAmount} TL aktarılacaktır.</p>
          </div>
          <div class="footer">
            <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
          </div>
        </div>
      </div>
    `,

    // Document upload deadline warning
    document_upload_warning: `
      ${baseStyle}
      <div class="container">
        <div class="header" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
          <h1>⚠️ Belge Yükleme Son Hatırlatma</h1>
        </div>
        <div class="content">
          <p>Sayın <strong>${data.lawyerName}</strong>,</p>
          <p>Zorunlu UYAP belgelerini yüklemeniz gerekmektedir.</p>
          <div class="warning-box">
            <p><strong>👤 Müvekkil:</strong> ${data.clientName}</p>
            <p><strong>📅 Randevu Tarihi:</strong> ${data.appointmentDate}</p>
            <p><strong>⏰ Kalan Süre:</strong> ${data.remainingHours} saat</p>
          </div>
          <p>Yüklenmesi gereken belgeler:</p>
          <ul>
            <li>Vekalet Kaydı</li>
            <li>Tensip Tutanağı veya Dava Açma Belgesi</li>
            <li>Taraf Bilgileri Sorgusu</li>
          </ul>
          <p style="color: #d97706; font-weight: bold;">
            Belgeler süresi içinde yüklenmezse işlem iptal edilecek ve müvekkile tam iade yapılacaktır.
          </p>
          <div class="footer">
            <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
          </div>
        </div>
      </div>
    `,

    // Document upload expired - full refund to client
    document_upload_expired_client: `
      ${baseStyle}
      <div class="container">
        <div class="header" style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);">
          <h1>❌ İşlem İptal Edildi</h1>
        </div>
        <div class="content">
          <p>Sayın <strong>${data.clientName}</strong>,</p>
          <p>Avukat ${data.lawyerName} gerekli belgeleri süresi içinde yükleyemediği için işlem iptal edilmiştir.</p>
          <div class="success-box">
            <p><strong>💵 Tam İade:</strong></p>
            <p>Ödemiş olduğunuz toplam ${data.totalAmount} TL bakiyenize iade edilmiştir.</p>
          </div>
          <p>Başka bir avukata başvurabilirsiniz.</p>
          <div class="footer">
            <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
          </div>
        </div>
      </div>
    `,

    // Document upload expired - lawyer penalty
    document_upload_expired_lawyer: `
      ${baseStyle}
      <div class="container">
        <div class="header" style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);">
          <h1>❌ İşlem İptal Edildi - Belge Süresi Doldu</h1>
        </div>
        <div class="content">
          <p>Sayın <strong>${data.lawyerName}</strong>,</p>
          <p>Zorunlu belgeleri ${DEADLINES.DOCUMENT_UPLOAD / 24} gün içinde yüklemediğiniz için işlem iptal edilmiştir.</p>
          <div class="danger-box">
            <p><strong>👤 Müvekkil:</strong> ${data.clientName}</p>
            <p><strong>📅 Randevu Tarihi:</strong> ${data.appointmentDate}</p>
            <p><strong>❌ Sonuç:</strong> Müvekkile tam iade yapıldı. Bu durum hesabınıza kaydedilmiştir.</p>
          </div>
          <div class="footer">
            <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
          </div>
        </div>
      </div>
    `,

    // Document correction deadline warning
    document_correction_warning: `
      ${baseStyle}
      <div class="container">
        <div class="header" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
          <h1>⚠️ Belge Düzeltme Gerekli</h1>
        </div>
        <div class="content">
          <p>Sayın <strong>${data.lawyerName}</strong>,</p>
          <p>Yüklediğiniz belgeler reddedildi. Düzeltmeniz gerekmektedir.</p>
          <div class="danger-box">
            <p><strong>Red Sebebi:</strong> ${data.rejectionReason}</p>
            <p><strong>⏰ Kalan Süre:</strong> ${data.remainingHours} saat</p>
          </div>
          <p style="color: #d97706; font-weight: bold;">
            ${DEADLINES.DOCUMENT_CORRECTION} saat içinde düzeltilmiş belgeleri yüklemezseniz 
            işlem iptal edilecek ve müvekkile tam iade yapılacaktır.
          </p>
          <div class="footer">
            <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
          </div>
        </div>
      </div>
    `,

    // Documents verified - payment released
    documents_verified_lawyer: `
      ${baseStyle}
      <div class="container">
        <div class="header" style="background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);">
          <h1>✅ Belgeler Onaylandı - Ödeme Aktarıldı</h1>
        </div>
        <div class="content">
          <p>Sayın <strong>${data.lawyerName}</strong>,</p>
          <p>Dava belgeleriniz onaylanmıştır ve ödeme hesabınıza aktarılmıştır.</p>
          <div class="success-box">
            <p><strong>👤 Müvekkil:</strong> ${data.clientName}</p>
            <p><strong>📅 Randevu Tarihi:</strong> ${data.appointmentDate}</p>
            <p><strong>💰 Aktarılan Tutar:</strong> ${data.amount} TL</p>
          </div>
          <div class="footer">
            <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
          </div>
        </div>
      </div>
    `,

    // Documents verified - client notification
    documents_verified_client: `
      ${baseStyle}
      <div class="container">
        <div class="header" style="background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);">
          <h1>✅ İşlem Tamamlandı</h1>
        </div>
        <div class="content">
          <p>Sayın <strong>${data.clientName}</strong>,</p>
          <p>Davanız için gerekli belgeler onaylandı. İşleminiz başarıyla tamamlanmıştır.</p>
          <div class="success-box">
            <p><strong>👨‍⚖️ Avukat:</strong> ${data.lawyerName}</p>
            <p><strong>📅 Randevu Tarihi:</strong> ${data.appointmentDate}</p>
          </div>
          <p>Avukatınızla mesajlaşma ve görüşme hizmetlerini kullanabilirsiniz.</p>
          <div class="footer">
            <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
          </div>
        </div>
      </div>
    `,
  };

  return templates[type] || `<p>${data.message || "Bildirim"}</p>`;
};

const logWorkflowHistory = async (
  supabase: any,
  appointmentId: string,
  fromStatus: string | null,
  toStatus: string,
  action: string,
  actionBy: string,
  actionByUserId: string | null = null,
  reason: string | null = null,
  amount: number | null = null,
  metadata: any = {}
) => {
  await supabase.from("appointment_workflow_history").insert({
    appointment_id: appointmentId,
    from_status: fromStatus,
    to_status: toStatus,
    action,
    action_by: actionBy,
    action_by_user_id: actionByUserId,
    reason,
    amount,
    metadata,
  });
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Starting comprehensive workflow deadline check...");

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const now = new Date();

    const results = {
      lawyerResponseExpired: 0,
      lawyerResponseWarned: 0,
      clientPaymentExpired: 0,
      clientPaymentWarned: 0,
      documentUploadExpired: 0,
      documentUploadWarned: 0,
      documentCorrectionExpired: 0,
      documentCorrectionWarned: 0,
      errors: [] as string[],
    };

    // Helper function to get user info
    const getUserInfo = async (userId: string) => {
      const { data } = await supabase.auth.admin.getUserById(userId);
      return data?.user;
    };

    // =====================================================
    // 1. CHECK LAWYER RESPONSE DEADLINE (48 hours)
    // =====================================================
    console.log("Checking lawyer response deadlines...");
    const { data: awaitingLawyerResponse } = await supabase
      .from("appointments")
      .select(`
        id, appointment_date, start_time, lawyer_net_amount, grand_total, created_at, lawyer_id, client_id,
        consultation_type, workflow_status, lawyer_response_deadline
      `)
      .eq("workflow_status", "awaiting_lawyer_response")
      .not("lawyer_response_deadline", "is", null);

    for (const appointment of awaitingLawyerResponse || []) {
      try {
        const deadline = new Date(appointment.lawyer_response_deadline);
        const hoursRemaining = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);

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

        if (!lawyer || !client) continue;

        const lawyerUser = await getUserInfo(lawyer.user_id);
        const appointmentDate = new Date(appointment.appointment_date).toLocaleDateString("tr-TR", {
          day: "numeric", month: "long", year: "numeric",
        });

        // Deadline expired - auto reject, refund deposit
        if (hoursRemaining <= 0) {
          console.log(`Lawyer response deadline expired for appointment ${appointment.id}`);

          // Cancel appointment
          await supabase
            .from("appointments")
            .update({
              status: "cancelled",
              workflow_status: "cancelled",
              cancellation_reason: "Avukat süresi içinde yanıt vermedi",
              cancelled_by: "system",
            })
            .eq("id", appointment.id);

          // Full refund to client
          await supabase.from("payment_transactions").insert({
            client_id: client.id,
            appointment_id: appointment.id,
            amount: DEPOSIT_AMOUNT,
            transaction_type: "refund",
            status: "completed",
            description: `Avukat yanıt vermedi - Depozito tam iade`,
            metadata: { reason: "lawyer_no_response", lawyer_id: lawyer.id },
          });

          // Log workflow history
          await logWorkflowHistory(
            supabase, appointment.id, "awaiting_lawyer_response", "cancelled",
            "lawyer_response_timeout", "system", null,
            "Avukat 48 saat içinde yanıt vermedi", DEPOSIT_AMOUNT, { refund_type: "full" }
          );

          // Notifications
          await supabase.from("notifications").insert([
            {
              user_id: client.user_id,
              title: "Randevu İptal Edildi",
              message: `${lawyer.name} randevu talebinize yanıt vermedi. ${DEPOSIT_AMOUNT.toLocaleString("tr-TR")} TL iade edildi.`,
              type: "appointment_cancelled",
              related_id: appointment.id,
              related_type: "appointment",
            },
            {
              user_id: lawyer.user_id,
              title: "Randevu İptal Edildi",
              message: `${client.name} ile randevunuz yanıt vermediğiniz için iptal edildi.`,
              type: "appointment_cancelled",
              related_id: appointment.id,
              related_type: "appointment",
            },
          ]);

          // Send emails
          if (client.email) {
            await resend.emails.send({
              from: "AvukatımDan <noreply@resend.dev>",
              to: [client.email],
              subject: "Randevu İptal Edildi - Avukat Yanıt Vermedi",
              html: getEmailTemplate("lawyer_no_response_client", { clientName: client.name, lawyerName: lawyer.name }),
            });
          }

          results.lawyerResponseExpired++;
        }
        // Warning: 12 hours remaining
        else if (hoursRemaining <= 12 && hoursRemaining > 0) {
          console.log(`Sending lawyer response warning for appointment ${appointment.id}`);

          await supabase.from("notifications").insert({
            user_id: lawyer.user_id,
            title: "Randevu Yanıtı Bekleniyor",
            message: `${client.name} randevu talebine ${Math.round(hoursRemaining)} saat içinde yanıt vermelisiniz!`,
            type: "deadline_warning",
            related_id: appointment.id,
            related_type: "appointment",
          });

          if (lawyerUser?.email) {
            await resend.emails.send({
              from: "AvukatımDan <noreply@resend.dev>",
              to: [lawyerUser.email],
              subject: "⏰ Randevu Talebi Bekliyor",
              html: getEmailTemplate("lawyer_response_warning", {
                lawyerName: lawyer.name,
                clientName: client.name,
                appointmentDate,
                price: (appointment.grand_total || appointment.lawyer_net_amount || 0)?.toLocaleString("tr-TR"),
                remainingHours: Math.round(hoursRemaining),
              }),
            });
          }

          results.lawyerResponseWarned++;
        }
      } catch (err) {
        console.error(`Error processing lawyer response for ${appointment.id}:`, err);
        results.errors.push(`lawyer_response_${appointment.id}: ${err}`);
      }
    }

    // =====================================================
    // 2. CHECK CLIENT PAYMENT DEADLINE (72 hours)
    // =====================================================
    console.log("Checking client payment deadlines...");
    const { data: awaitingPayment } = await supabase
      .from("appointments")
      .select(`
        id, appointment_date, start_time, lawyer_net_amount, grand_total, created_at, lawyer_id, client_id,
        workflow_status, remaining_payment_deadline
      `)
      .eq("workflow_status", "awaiting_remaining_payment")
      .not("remaining_payment_deadline", "is", null);

    for (const appointment of awaitingPayment || []) {
      try {
        const deadline = new Date(appointment.remaining_payment_deadline);
        const hoursRemaining = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);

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

        if (!lawyer || !client) continue;

        const lawyerUser = await getUserInfo(lawyer.user_id);
        const appointmentDate = new Date(appointment.appointment_date).toLocaleDateString("tr-TR", {
          day: "numeric", month: "long", year: "numeric",
        });

        // Deadline expired - cancel with penalty
        if (hoursRemaining <= 0) {
          console.log(`Client payment deadline expired for appointment ${appointment.id}`);

          const penaltyAmount = DEPOSIT_AMOUNT * (CLIENT_PENALTY_PERCENT / 100);
          const refundAmount = DEPOSIT_AMOUNT - penaltyAmount;

          // Cancel appointment
          await supabase
            .from("appointments")
            .update({
              status: "cancelled",
              workflow_status: "cancelled",
              cancellation_reason: "Müvekkil kalan ödemeyi yapmadı",
              cancelled_by: "system",
              penalty_amount: penaltyAmount,
            })
            .eq("id", appointment.id);

          // Partial refund to client (minus penalty)
          await supabase.from("payment_transactions").insert({
            client_id: client.id,
            appointment_id: appointment.id,
            amount: refundAmount,
            transaction_type: "refund",
            status: "completed",
            description: `Ödeme yapılmadı - Kısmi iade (${CLIENT_PENALTY_PERCENT}% ceza kesildi)`,
            metadata: { reason: "client_payment_timeout", penalty: penaltyAmount },
          });

          // Log workflow history
          await logWorkflowHistory(
            supabase, appointment.id, "awaiting_remaining_payment", "cancelled",
            "client_payment_timeout", "system", null,
            "Müvekkil 72 saat içinde ödeme yapmadı", refundAmount, { penalty: penaltyAmount }
          );

          // Notifications
          await supabase.from("notifications").insert([
            {
              user_id: client.user_id,
              title: "Randevu İptal Edildi - Ödeme Yapılmadı",
              message: `Ödeme yapmadığınız için randevu iptal edildi. ${penaltyAmount.toLocaleString("tr-TR")} TL ceza kesildi.`,
              type: "appointment_cancelled",
              related_id: appointment.id,
              related_type: "appointment",
            },
            {
              user_id: lawyer.user_id,
              title: "Randevu İptal Edildi",
              message: `${client.name} ödeme yapmadı. Tazminat olarak size ödeme yapılacaktır.`,
              type: "appointment_cancelled",
              related_id: appointment.id,
              related_type: "appointment",
            },
          ]);

          // Send emails
          if (client.email) {
            await resend.emails.send({
              from: "AvukatımDan <noreply@resend.dev>",
              to: [client.email],
              subject: "Randevu İptal Edildi - Ödeme Yapılmadı",
              html: getEmailTemplate("client_payment_expired", {
                clientName: client.name,
                lawyerName: lawyer.name,
                appointmentDate,
                penaltyAmount: penaltyAmount.toLocaleString("tr-TR"),
                refundAmount: refundAmount.toLocaleString("tr-TR"),
              }),
            });
          }

          if (lawyerUser?.email) {
            await resend.emails.send({
              from: "AvukatımDan <noreply@resend.dev>",
              to: [lawyerUser.email],
              subject: "Randevu İptal Edildi - Müvekkil Ödeme Yapmadı",
              html: getEmailTemplate("client_payment_expired_lawyer", {
                lawyerName: lawyer.name,
                clientName: client.name,
                compensationAmount: penaltyAmount.toLocaleString("tr-TR"),
              }),
            });
          }

          results.clientPaymentExpired++;
        }
        // Warning: 24 hours remaining
        else if (hoursRemaining <= 24 && hoursRemaining > 0) {
          console.log(`Sending client payment warning for appointment ${appointment.id}`);

          const remainingAmount = (appointment.grand_total || 0) - DEPOSIT_AMOUNT;

          await supabase.from("notifications").insert({
            user_id: client.user_id,
            title: "Ödeme Bekleniyor",
            message: `Kalan ${remainingAmount.toLocaleString("tr-TR")} TL ödemeyi ${Math.round(hoursRemaining)} saat içinde yapmalısınız!`,
            type: "deadline_warning",
            related_id: appointment.id,
            related_type: "appointment",
          });

          if (client.email) {
            await resend.emails.send({
              from: "AvukatımDan <noreply@resend.dev>",
              to: [client.email],
              subject: "⏰ Ödeme Bekleniyor",
              html: getEmailTemplate("client_payment_warning", {
                clientName: client.name,
                lawyerName: lawyer.name,
                appointmentDate,
                remainingAmount: remainingAmount.toLocaleString("tr-TR"),
                remainingHours: Math.round(hoursRemaining),
              }),
            });
          }

          results.clientPaymentWarned++;
        }
      } catch (err) {
        console.error(`Error processing client payment for ${appointment.id}:`, err);
        results.errors.push(`client_payment_${appointment.id}: ${err}`);
      }
    }

    // =====================================================
    // 3. CHECK DOCUMENT UPLOAD DEADLINE (5 days)
    // =====================================================
    console.log("Checking document upload deadlines...");
    const { data: awaitingDocuments } = await supabase
      .from("appointments")
      .select(`
        id, appointment_date, start_time, lawyer_net_amount, grand_total, lawyer_id, client_id,
        workflow_status, document_upload_deadline
      `)
      .eq("workflow_status", "awaiting_documents")
      .not("document_upload_deadline", "is", null);

    for (const appointment of awaitingDocuments || []) {
      try {
        const deadline = new Date(appointment.document_upload_deadline);
        const hoursRemaining = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);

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

        if (!lawyer || !client) continue;

        const lawyerUser = await getUserInfo(lawyer.user_id);
        const appointmentDate = new Date(appointment.appointment_date).toLocaleDateString("tr-TR", {
          day: "numeric", month: "long", year: "numeric",
        });

        // Deadline expired - full refund to client
        if (hoursRemaining <= 0) {
          console.log(`Document upload deadline expired for appointment ${appointment.id}`);

          // Cancel appointment
          await supabase
            .from("appointments")
            .update({
              status: "cancelled",
              workflow_status: "cancelled",
              cancellation_reason: "Avukat belgeleri yüklemedi",
              cancelled_by: "system",
            })
            .eq("id", appointment.id);

          // Full refund to client (deposit + remaining)
          const totalPaid = appointment.grand_total || DEPOSIT_AMOUNT;
          await supabase.from("payment_transactions").insert({
            client_id: client.id,
            appointment_id: appointment.id,
            amount: totalPaid,
            transaction_type: "refund",
            status: "completed",
            description: `Avukat belge yüklemedi - Tam iade`,
            metadata: { reason: "document_upload_timeout", lawyer_id: lawyer.id },
          });

          // Record lawyer penalty
          await supabase.rpc("record_lawyer_rejection", { p_lawyer_id: lawyer.id });

          // Log workflow history
          await logWorkflowHistory(
            supabase, appointment.id, "awaiting_documents", "cancelled",
            "document_upload_timeout", "system", null,
            "Avukat 5 gün içinde belge yüklemedi", totalPaid, { refund_type: "full" }
          );

          // Notifications
          await supabase.from("notifications").insert([
            {
              user_id: client.user_id,
              title: "İşlem İptal Edildi",
              message: `${lawyer.name} belgeleri yüklemedi. ${totalPaid.toLocaleString("tr-TR")} TL iade edildi.`,
              type: "appointment_cancelled",
              related_id: appointment.id,
              related_type: "appointment",
            },
            {
              user_id: lawyer.user_id,
              title: "İşlem İptal Edildi - Belge Süresi Doldu",
              message: `Belgeleri yüklemediğiniz için işlem iptal edildi ve hesabınıza ceza puanı eklendi.`,
              type: "appointment_cancelled",
              related_id: appointment.id,
              related_type: "appointment",
            },
          ]);

          // Send emails
          if (client.email) {
            await resend.emails.send({
              from: "AvukatımDan <noreply@resend.dev>",
              to: [client.email],
              subject: "İşlem İptal Edildi - Belgeler Yüklenmedi",
              html: getEmailTemplate("document_upload_expired_client", {
                clientName: client.name,
                lawyerName: lawyer.name,
                totalAmount: totalPaid.toLocaleString("tr-TR"),
              }),
            });
          }

          if (lawyerUser?.email) {
            await resend.emails.send({
              from: "AvukatımDan <noreply@resend.dev>",
              to: [lawyerUser.email],
              subject: "İşlem İptal Edildi - Belge Süresi Doldu",
              html: getEmailTemplate("document_upload_expired_lawyer", {
                lawyerName: lawyer.name,
                clientName: client.name,
                appointmentDate,
              }),
            });
          }

          results.documentUploadExpired++;
        }
        // Warning: 48 hours remaining
        else if (hoursRemaining <= 48 && hoursRemaining > 0) {
          console.log(`Sending document upload warning for appointment ${appointment.id}`);

          await supabase.from("notifications").insert({
            user_id: lawyer.user_id,
            title: "Belge Yükleme Hatırlatması",
            message: `${client.name} ile işlem için belge yüklemek için ${Math.round(hoursRemaining)} saatiniz kaldı!`,
            type: "deadline_warning",
            related_id: appointment.id,
            related_type: "appointment",
          });

          if (lawyerUser?.email) {
            await resend.emails.send({
              from: "AvukatımDan <noreply@resend.dev>",
              to: [lawyerUser.email],
              subject: "⚠️ Belge Yükleme Son Hatırlatma",
              html: getEmailTemplate("document_upload_warning", {
                lawyerName: lawyer.name,
                clientName: client.name,
                appointmentDate,
                remainingHours: Math.round(hoursRemaining),
              }),
            });
          }

          results.documentUploadWarned++;
        }
      } catch (err) {
        console.error(`Error processing document upload for ${appointment.id}:`, err);
        results.errors.push(`document_upload_${appointment.id}: ${err}`);
      }
    }

    // =====================================================
    // 4. CHECK DOCUMENT CORRECTION DEADLINE (48 hours)
    // =====================================================
    console.log("Checking document correction deadlines...");
    const { data: awaitingCorrection } = await supabase
      .from("appointments")
      .select(`
        id, appointment_date, lawyer_net_amount, grand_total, lawyer_id, client_id,
        workflow_status, document_correction_deadline
      `)
      .eq("workflow_status", "awaiting_document_correction")
      .not("document_correction_deadline", "is", null);

    for (const appointment of awaitingCorrection || []) {
      try {
        const deadline = new Date(appointment.document_correction_deadline);
        const hoursRemaining = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);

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

        if (!lawyer || !client) continue;

        const lawyerUser = await getUserInfo(lawyer.user_id);

        // Deadline expired - full refund
        if (hoursRemaining <= 0) {
          console.log(`Document correction deadline expired for appointment ${appointment.id}`);

          // Cancel appointment
          await supabase
            .from("appointments")
            .update({
              status: "cancelled",
              workflow_status: "cancelled",
              cancellation_reason: "Avukat belgeleri düzeltmedi",
              cancelled_by: "system",
            })
            .eq("id", appointment.id);

          // Full refund
          const totalPaid = appointment.grand_total || DEPOSIT_AMOUNT;
          await supabase.from("payment_transactions").insert({
            client_id: client.id,
            appointment_id: appointment.id,
            amount: totalPaid,
            transaction_type: "refund",
            status: "completed",
            description: `Avukat belgeleri düzeltmedi - Tam iade`,
            metadata: { reason: "document_correction_timeout" },
          });

          // Log workflow history
          await logWorkflowHistory(
            supabase, appointment.id, "awaiting_document_correction", "cancelled",
            "document_correction_timeout", "system", null,
            "Avukat 48 saat içinde belgeleri düzeltmedi", totalPaid
          );

          // Notifications
          await supabase.from("notifications").insert([
            {
              user_id: client.user_id,
              title: "İşlem İptal Edildi",
              message: `Avukat belgeleri düzeltemedi. ${totalPaid.toLocaleString("tr-TR")} TL iade edildi.`,
              type: "appointment_cancelled",
              related_id: appointment.id,
              related_type: "appointment",
            },
            {
              user_id: lawyer.user_id,
              title: "İşlem İptal Edildi",
              message: `Belgeleri düzeltmediğiniz için işlem iptal edildi.`,
              type: "appointment_cancelled",
              related_id: appointment.id,
              related_type: "appointment",
            },
          ]);

          results.documentCorrectionExpired++;
        }
        // Warning: 12 hours remaining
        else if (hoursRemaining <= 12 && hoursRemaining > 0) {
          const { data: rejectedDoc } = await supabase
            .from("lawyer_case_documents")
            .select("last_rejection_reason")
            .eq("appointment_id", appointment.id)
            .eq("verification_status", "rejected")
            .single();

          await supabase.from("notifications").insert({
            user_id: lawyer.user_id,
            title: "Belge Düzeltme Son Hatırlatma",
            message: `Belgeleri düzeltmek için ${Math.round(hoursRemaining)} saatiniz kaldı!`,
            type: "deadline_warning",
            related_id: appointment.id,
            related_type: "appointment",
          });

          if (lawyerUser?.email) {
            await resend.emails.send({
              from: "AvukatımDan <noreply@resend.dev>",
              to: [lawyerUser.email],
              subject: "⚠️ Belge Düzeltme Son Hatırlatma",
              html: getEmailTemplate("document_correction_warning", {
                lawyerName: lawyer.name,
                rejectionReason: rejectedDoc?.last_rejection_reason || "Belgeler uygun değil",
                remainingHours: Math.round(hoursRemaining),
              }),
            });
          }

          results.documentCorrectionWarned++;
        }
      } catch (err) {
        console.error(`Error processing document correction for ${appointment.id}:`, err);
        results.errors.push(`document_correction_${appointment.id}: ${err}`);
      }
    }

    console.log("Workflow deadline check completed:", results);

    return new Response(
      JSON.stringify({ success: true, results }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in workflow deadline checker:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
