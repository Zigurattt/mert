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
  template: "appointment_reminder" | "appointment_reminder_24h" | "appointment_reminder_1h" | "appointment_request" | "appointment_confirmed" | "appointment_confirmed_lawyer" | "appointment_cancelled" | "appointment_cancelled_lawyer" | "application_status" | "profile_approved" | "documents_uploaded" | "documents_verified" | "document_reminder" | "document_deadline" | "payment_deadline" | "case_expiring" | "profile_incomplete" | "new_message" | "new_application" | "action_required" | "deadline_warning" | "consultation_fee_paid" | "general";
  data: any;
}

const getEmailTemplate = (template: string, data: any) => {
  const baseStyle = `
    <style>
      body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
      .container { max-width: 600px; margin: 0 auto; padding: 20px; }
      .header { background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
      .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
      .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6; }
      .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin-top: 20px; }
      .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
    </style>
  `;

  switch (template) {
    case "appointment_request":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header">
            <h1>📅 Yeni Randevu Talebi</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.lawyerName}</strong>,</p>
            <p>Yeni bir randevu talebiniz var!</p>
            <div class="info-box">
              <p><strong>👤 Müvekkil:</strong> ${data.clientName}</p>
              <p><strong>📅 Tarih:</strong> ${data.appointmentDate}</p>
              <p><strong>🕐 Saat:</strong> ${data.appointmentTime}</p>
              <p><strong>📍 Tür:</strong> ${data.consultationType === 'online' ? '💻 Online Görüşme' : '🏢 Ofis Görüşmesi'}</p>
              <p><strong>💰 Ücret:</strong> ${data.price} TL</p>
              ${data.notes ? `<p><strong>📝 Not:</strong> ${data.notes}</p>` : ''}
            </div>
            <p>Lütfen panelinizden randevuyu onaylayın veya reddedin.</p>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    case "appointment_confirmed":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header">
            <h1>✅ Randevunuz Onaylandı!</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.clientName}</strong>,</p>
            <p>Randevunuz başarıyla onaylanmıştır!</p>
            <div class="info-box">
              <p><strong>👨‍⚖️ Avukat:</strong> ${data.lawyerName}</p>
              <p><strong>📅 Tarih:</strong> ${data.appointmentDate}</p>
              <p><strong>🕐 Saat:</strong> ${data.appointmentTime}</p>
              <p><strong>📍 Tür:</strong> ${data.consultationType === 'online' ? '💻 Online Görüşme' : '🏢 Ofis Görüşmesi'}</p>
              ${data.meetLink ? `<p><strong>🔗 Görüşme Linki:</strong> <a href="${data.meetLink}">${data.meetLink}</a></p>` : ''}
            </div>
            <p>Lütfen ödemeyi tamamlayarak randevunuzu kesinleştirin.</p>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    case "appointment_confirmed_lawyer":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header">
            <h1>📋 Randevu Onay Bildirimi</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.lawyerName}</strong>,</p>
            <p>Aşağıdaki randevuyu onayladınız:</p>
            <div class="info-box">
              <p><strong>👤 Müvekkil:</strong> ${data.clientName}</p>
              <p><strong>📅 Tarih:</strong> ${data.appointmentDate}</p>
              <p><strong>🕐 Saat:</strong> ${data.appointmentTime}</p>
              <p><strong>📍 Tür:</strong> ${data.consultationType === 'online' ? '💻 Online Görüşme' : '🏢 Ofis Görüşmesi'}</p>
              <p><strong>💰 Ücret:</strong> ${data.price} TL</p>
              ${data.meetLink ? `<p><strong>🔗 Görüşme Linki:</strong> <a href="${data.meetLink}">${data.meetLink}</a></p>` : ''}
            </div>
            <p>Müvekkilinize ödeme bildirimi gönderildi.</p>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    case "appointment_reminder":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header">
            <h1>⏰ Randevu Hatırlatması</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.clientName}</strong>,</p>
            <p>Yaklaşan randevunuzu hatırlatmak isteriz:</p>
            <div class="info-box">
              <p><strong>👨‍⚖️ Avukat:</strong> ${data.lawyerName}</p>
              <p><strong>📅 Tarih:</strong> ${data.appointmentDate}</p>
              <p><strong>🕐 Saat:</strong> ${data.appointmentTime}</p>
              <p><strong>📍 Tür:</strong> ${data.consultationType === 'online' ? '💻 Online Görüşme' : '🏢 Ofis Görüşmesi'}</p>
              ${data.meetLink ? `<p><strong>🔗 Görüşme Linki:</strong> <a href="${data.meetLink}">${data.meetLink}</a></p>` : ''}
            </div>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    case "appointment_reminder_24h":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header">
            <h1>📅 Yarın Randevunuz Var!</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.userName || data.clientName}</strong>,</p>
            <p>Yarın gerçekleşecek randevunuzu hatırlatmak isteriz:</p>
            <div class="info-box">
              <p><strong>👤 ${data.userType === 'client' ? 'Avukat' : 'Müvekkil'}:</strong> ${data.otherPartyName}</p>
              <p><strong>📅 Tarih:</strong> ${data.appointmentDate}</p>
              <p><strong>🕐 Saat:</strong> ${data.appointmentTime}</p>
              <p><strong>📍 Danışma Türü:</strong> ${data.consultationType === 'online' ? '💻 Online Görüşme' : '🏢 Ofis Görüşmesi'}</p>
            </div>
            <p>Lütfen randevunuz için hazırlıklarınızı yapın.</p>
            <a href="${data.dashboardUrl}" class="button">Randevu Detayları</a>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    case "appointment_reminder_1h":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
            <h1>🔔 Randevunuz 1 Saat İçinde!</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.userName || data.clientName}</strong>,</p>
            <div class="info-box" style="border-left: 4px solid #f59e0b; background: #fffbeb;">
              <p style="font-size: 18px; font-weight: bold; color: #d97706;">⏰ Randevunuz 1 saat içinde başlayacak!</p>
              <p><strong>👤 ${data.userType === 'client' ? 'Avukat' : 'Müvekkil'}:</strong> ${data.otherPartyName}</p>
              <p><strong>🕐 Saat:</strong> ${data.appointmentTime}</p>
            </div>
            ${data.meetLink ? `<a href="${data.meetLink}" class="button" style="background: #f59e0b;">Görüşmeye Katıl</a>` : `<a href="${data.dashboardUrl}" class="button">Panele Git</a>`}
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    case "document_deadline":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
            <h1>📄 Belge Yükleme Süresi Doluyor!</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.userName}</strong>,</p>
            <div class="info-box" style="border-left: 4px solid #f59e0b; background: #fffbeb;">
              <p><strong>⚠️ Son Tarih:</strong> ${data.deadline}</p>
              <p><strong>📋 Randevu:</strong> ${data.appointmentInfo}</p>
            </div>
            <p>Lütfen gerekli belgeleri en kısa sürede yükleyin. Süre dolduğunda işlem iptal edilebilir.</p>
            <a href="${data.dashboardUrl}" class="button">Belge Yükle</a>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    case "payment_deadline":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header" style="background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);">
            <h1>💳 Ödeme Süresi Doluyor!</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.userName}</strong>,</p>
            <div class="info-box" style="border-left: 4px solid #dc2626; background: #fef2f2;">
              <p><strong>💰 Ödenecek Tutar:</strong> ${data.amount} ₺</p>
              <p><strong>⏰ Son Tarih:</strong> ${data.deadline}</p>
            </div>
            <p style="color: #dc2626; font-weight: bold;">Süre dolduğunda randevunuz iptal edilecektir!</p>
            <a href="${data.dashboardUrl}" class="button" style="background: #dc2626;">Ödeme Yap</a>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    case "case_expiring":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
            <h1>📋 Dava İlanı Süresi Doluyor!</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.userName}</strong>,</p>
            <div class="info-box" style="border-left: 4px solid #f59e0b;">
              <p><strong>📋 İlan:</strong> ${data.caseTitle}</p>
              <p><strong>⏰ Bitiş Tarihi:</strong> ${data.expiresAt}</p>
            </div>
            <p>İlanınızı yenilemek veya düzenlemek için giriş yapın.</p>
            <a href="${data.dashboardUrl}" class="button">İlanı Görüntüle</a>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    case "profile_incomplete":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header">
            <h1>👤 Profilinizi Tamamlayın</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.userName}</strong>,</p>
            <p>Profilinizde bazı eksik bilgiler bulunmaktadır:</p>
            <div class="info-box">
              <ul>
                ${(data.missingFields || ['Profil bilgileri']).map((f: string) => `<li>${f}</li>`).join('')}
              </ul>
            </div>
            <p>${data.userType === 'lawyer' ? 'Müvekkillerin sizi daha kolay bulabilmesi için profilinizi tamamlayın.' : 'Avukatlarla daha etkili iletişim kurmak için profilinizi tamamlayın.'}</p>
            <a href="${data.profileUrl}" class="button">Profili Tamamla</a>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    case "new_message":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header">
            <h1>💬 Yeni Mesajınız Var!</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.recipientName}</strong>,</p>
            <div class="info-box">
              <p><strong>📨 Gönderen:</strong> ${data.senderName}</p>
              <p><strong>📝 Mesaj:</strong></p>
              <p style="background: #f1f5f9; padding: 15px; border-radius: 8px; font-style: italic;">"${data.messagePreview}"</p>
            </div>
            <a href="${data.messageUrl}" class="button">Mesajı Görüntüle</a>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    case "new_application":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header" style="background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);">
            <h1>📩 Yeni Başvuru!</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.userName}</strong>,</p>
            <p>Dava ilanınıza yeni bir avukat başvurdu!</p>
            <div class="info-box" style="border-left: 4px solid #22c55e;">
              <p><strong>📋 İlan:</strong> ${data.caseTitle}</p>
              <p><strong>👨‍⚖️ Başvuran Avukat:</strong> ${data.lawyerName}</p>
              ${data.message ? `<p><strong>💬 Mesaj:</strong> ${data.message}</p>` : ''}
            </div>
            <a href="${data.dashboardUrl}" class="button" style="background: #22c55e;">Başvuruyu İncele</a>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    case "appointment_cancelled":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header" style="background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);">
            <h1>❌ Randevu İptal Edildi</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.clientName}</strong>,</p>
            <p>Aşağıdaki randevunuz iptal edilmiştir:</p>
            <div class="info-box" style="border-left: 4px solid #dc2626;">
              <p><strong>👨‍⚖️ Avukat:</strong> ${data.lawyerName}</p>
              <p><strong>📅 Tarih:</strong> ${data.appointmentDate}</p>
              <p><strong>🕐 Saat:</strong> ${data.appointmentTime}</p>
              ${data.reason ? `<p><strong>📝 İptal Sebebi:</strong> ${data.reason}</p>` : ''}
              ${data.cancelledBy ? `<p><strong>👤 İptal Eden:</strong> ${data.cancelledBy}</p>` : ''}
            </div>
            <p>Yeni bir randevu almak için platformumuzu ziyaret edebilirsiniz.</p>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    case "appointment_cancelled_lawyer":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header" style="background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);">
            <h1>❌ Randevu İptal Bildirimi</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.lawyerName}</strong>,</p>
            <p>Aşağıdaki randevunuz iptal edilmiştir:</p>
            <div class="info-box" style="border-left: 4px solid #dc2626;">
              <p><strong>👤 Müvekkil:</strong> ${data.clientName}</p>
              <p><strong>📅 Tarih:</strong> ${data.appointmentDate}</p>
              <p><strong>🕐 Saat:</strong> ${data.appointmentTime}</p>
              ${data.reason ? `<p><strong>📝 İptal Sebebi:</strong> ${data.reason}</p>` : ''}
              ${data.cancelledBy ? `<p><strong>👤 İptal Eden:</strong> ${data.cancelledBy}</p>` : ''}
            </div>
            <p>Bu zaman dilimi müsaitlik takvimize geri eklenmiştir.</p>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    case "application_status":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header">
            <h1>${data.status === 'accepted' ? '✅' : '❌'} Başvuru Durumu</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.lawyerName}</strong>,</p>
            <div class="info-box">
              <p><strong>📋 Dava:</strong> ${data.caseTitle}</p>
              <p><strong>📌 Durum:</strong> ${data.status === 'accepted' ? 'Kabul Edildi ✅' : 'Reddedildi ❌'}</p>
              ${data.message ? `<p><strong>💬 Mesaj:</strong> ${data.message}</p>` : ''}
            </div>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    case "profile_approved":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header">
            <h1>🎉 Profiliniz Onaylandı!</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.lawyerName}</strong>,</p>
            <p>Tebrikler! Avukat profiliniz sistem yöneticileri tarafından onaylanmıştır.</p>
            <div class="info-box">
              <p>✅ Artık müvekkillere hizmet verebilirsiniz</p>
              <p>✅ Randevu taleplerini kabul edebilirsiniz</p>
              <p>✅ Dava başvurularını değerlendirebilirsiniz</p>
            </div>
            <p>Başarılar dileriz!</p>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    case "documents_uploaded":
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
              <p><strong>📅 Tarih:</strong> ${data.appointmentDate}</p>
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
            <div class="info-box" style="border-left: 4px solid #22c55e;">
              <p><strong>👤 Müvekkil:</strong> ${data.clientName}</p>
              <p><strong>👨‍⚖️ Avukat:</strong> ${data.lawyerName}</p>
              <p><strong>💰 Tutar:</strong> ${data.price} TL</p>
            </div>
            ${data.isLawyer ? '<p style="color: #22c55e; font-weight: bold;">💵 Ödeme hesabınıza aktarılmıştır.</p>' : ''}
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    case "document_reminder":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
            <h1>⚠️ Belge Yükleme Hatırlatması</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.lawyerName}</strong>,</p>
            <p>Aşağıdaki randevu için zorunlu belgelerin yüklenmesi gerekmektedir.</p>
            <div class="info-box" style="border-left: 4px solid #f59e0b;">
              <p><strong>👤 Müvekkil:</strong> ${data.clientName}</p>
              <p><strong>📅 Randevu:</strong> ${data.appointmentDate}</p>
              <p><strong>💰 Tutar:</strong> ${data.price} TL</p>
              <p><strong>⏰ Kalan Süre:</strong> ${data.remainingDays} gün</p>
            </div>
            <p style="color: #d97706; font-weight: bold;">
              Belgeler 5 gün içinde yüklenmezse işlem otomatik olarak iptal edilecek 
              ve müvekkile iade yapılacaktır.
            </p>
            <p>Gerekli belgeler:</p>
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
    case "action_required":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header" style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);">
            <h1>🔔 İşlem Sırası Sizde!</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.recipientName}</strong>,</p>
            <p style="font-size: 18px; color: #1d4ed8; font-weight: bold;">
              ${data.actionTitle}
            </p>
            <div class="info-box" style="border-left: 4px solid #3b82f6;">
              <p><strong>📋 İşlem:</strong> ${data.actionDescription}</p>
              <p><strong>👤 ${data.otherPartyLabel}:</strong> ${data.otherPartyName}</p>
              <p><strong>📅 Son Tarih:</strong> ${data.deadline}</p>
              <p><strong>⏰ Kalan Süre:</strong> <span style="color: ${data.isUrgent ? '#dc2626' : '#3b82f6'}; font-weight: bold;">${data.remainingTime}</span></p>
            </div>
            <p>${data.additionalInfo || ''}</p>
            <a href="${data.dashboardUrl}" class="button">Panele Git</a>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    case "deadline_warning":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header" style="background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);">
            <h1>⚠️ ACİL: Süre Dolmak Üzere!</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.recipientName}</strong>,</p>
            <p style="font-size: 18px; color: #dc2626; font-weight: bold;">
              İşleminiz için son ${data.remainingTime} kaldı!
            </p>
            <div class="info-box" style="border-left: 4px solid #dc2626; background: #fef2f2;">
              <p><strong>📋 İşlem:</strong> ${data.actionDescription}</p>
              <p><strong>👤 ${data.otherPartyLabel}:</strong> ${data.otherPartyName}</p>
              <p><strong>⏰ Son Tarih:</strong> ${data.deadline}</p>
            </div>
            <p style="color: #dc2626; font-weight: bold;">
              ${data.warningMessage}
            </p>
            <a href="${data.dashboardUrl}" class="button" style="background: #dc2626;">Hemen İşlem Yap</a>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    case "consultation_fee_paid":
      return `
        ${baseStyle}
        <div class="container">
          <div class="header" style="background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);">
            <h1>✅ Ön Görüşme Bedeli Ödendi</h1>
          </div>
          <div class="content">
            <p>Sayın <strong>${data.recipientName}</strong>,</p>
            <p>${data.userType === 'client' ? 'Ön görüşme katılım bedeliniz başarıyla ödendi.' : 'Yeni bir ön görüşme talebi aldınız.'}</p>
            <div class="info-box" style="border-left: 4px solid #22c55e; background: #f0fdf4;">
              <p><strong>${data.userType === 'client' ? '👨‍⚖️ Avukat' : '👤 Müvekkil'}:</strong> ${data.otherPartyName}</p>
              <p><strong>📋 Hizmet:</strong> ${data.serviceName}</p>
              <p><strong>📅 Randevu Tarihi:</strong> ${data.appointmentDate}</p>
              <p><strong>💰 Ön Görüşme Bedeli:</strong> ${data.consultationFee} TL</p>
              <p><strong>💵 Tahmini Hizmet Bedeli:</strong> ${data.estimatedPrice} TL</p>
            </div>
            ${data.userType === 'client' 
              ? '<p>Randevunuz avukata iletildi. Avukat onayı bekleniyor.</p>' 
              : '<p>Lütfen randevu talebini inceleyip onaylayın veya reddedin.</p>'}
            <a href="${data.dashboardUrl}" class="button" style="background: #22c55e;">Panele Git</a>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
      `;
    default:
      return `
        ${baseStyle}
        <div class="container">
          <div class="header">
            <h1>${data.title || '📬 Bilgilendirme'}</h1>
          </div>
          <div class="content">
            <p>${data.message}</p>
            <div class="footer">
              <p>AvukatımDan - Türkiye'nin Dijital Avukat Ağı</p>
            </div>
          </div>
        </div>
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