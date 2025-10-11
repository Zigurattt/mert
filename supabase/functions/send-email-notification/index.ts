import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@4.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface EmailRequest {
  to: string;
  subject: string;
  template: "appointment_reminder" | "appointment_request" | "appointment_confirmed" | "application_status" | "profile_approved" | "general";
  data: any;
}

const getEmailTemplate = (template: string, data: any) => {
  switch (template) {
    case "appointment_request":
      return `
        <h1>Yeni Randevu Talebi</h1>
        <p>Sayın ${data.lawyerName},</p>
        <p>${data.clientName} adlı müvekkil ${data.appointmentDate} tarihinde saat ${data.appointmentTime}'da ${data.consultationType === 'online' ? 'online' : 'ofis'} randevusu talep etti.</p>
        ${data.notes ? `<p>Not: ${data.notes}</p>` : ''}
        <p>Ücret: ${data.price} TL</p>
        <p>Lütfen panelinizden randevuyu onaylayın veya reddedin.</p>
        <p>İyi günler dileriz.</p>
      `;
    case "appointment_confirmed":
      return `
        <h1>Randevunuz Onaylandı</h1>
        <p>Sayın ${data.clientName},</p>
        <p>${data.lawyerName} ile ${data.appointmentDate} tarihinde saat ${data.appointmentTime}'daki randevunuz onaylandı.</p>
        <p>Lütfen ödemeyi tamamlayarak randevunuzu kesinleştirin.</p>
        ${data.meetLink ? `<p>Görüşme linki: <a href="${data.meetLink}">${data.meetLink}</a></p>` : ''}
        <p>İyi günler dileriz.</p>
      `;
    case "appointment_reminder":
      return `
        <h1>Randevu Hatırlatması</h1>
        <p>Sayın ${data.clientName},</p>
        <p>${data.appointmentDate} tarihinde saat ${data.appointmentTime}'da ${data.lawyerName} ile randevunuz bulunmaktadır.</p>
        <p>Randevu türü: ${data.consultationType}</p>
        ${data.meetLink ? `<p>Görüşme linki: <a href="${data.meetLink}">${data.meetLink}</a></p>` : ''}
        <p>İyi günler dileriz.</p>
      `;
    case "application_status":
      return `
        <h1>Başvuru Durumu Güncellemesi</h1>
        <p>Sayın ${data.lawyerName},</p>
        <p>"${data.caseTitle}" başlıklı davaya yaptığınız başvuru ${data.status === 'accepted' ? 'kabul edildi' : 'reddedildi'}.</p>
        ${data.message ? `<p>Mesaj: ${data.message}</p>` : ''}
        <p>İyi günler dileriz.</p>
      `;
    case "profile_approved":
      return `
        <h1>Profil Onaylandı</h1>
        <p>Sayın ${data.lawyerName},</p>
        <p>Avukat profiliniz sistem yöneticileri tarafından onaylanmıştır. Artık müvekkillere hizmet verebilirsiniz.</p>
        <p>Başarılar dileriz.</p>
      `;
    default:
      return `
        <h1>${data.title || 'Bilgilendirme'}</h1>
        <p>${data.message}</p>
      `;
  }
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { to, subject, template, data }: EmailRequest = await req.json();

    if (!to || !subject) {
      throw new Error("E-posta adresi ve konu gereklidir");
    }

    const htmlContent = getEmailTemplate(template, data);

    const emailResponse = await resend.emails.send({
      from: "AvukatımDan <noreply@resend.dev>",
      to: [to],
      subject: subject,
      html: htmlContent,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify(emailResponse), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-email-notification function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);