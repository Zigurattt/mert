import { supabase } from "@/integrations/supabase/client";
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

const DEPOSIT_AMOUNT = 1000;

export const DEADLINES = {
  LAWYER_RESPONSE_HOURS: 48,
  CLIENT_PAYMENT_HOURS: 72,
  DOCUMENT_UPLOAD_HOURS: 120,
  ADMIN_APPROVAL_HOURS: 72,
  DOCUMENT_CORRECTION_HOURS: 48,
};

// Send workflow notification to relevant parties
const sendWorkflowNotifications = async (
  appointmentId: string,
  workflowStatus: string,
  deadline: string | null
) => {
  try {
    // Get appointment with related data
    const { data: appointment } = await supabase
      .from("appointments")
      .select(`
        *,
        clients!inner(id, name, email, user_id),
        lawyers!inner(id, name, user_id)
      `)
      .eq("id", appointmentId)
      .single();

    if (!appointment) return;

    const client = appointment.clients;
    const lawyer = appointment.lawyers;
    const formattedDeadline = deadline ? format(new Date(deadline), 'dd MMMM yyyy HH:mm', { locale: tr }) : '';

    const isLawyerTurn = ['awaiting_lawyer_response', 'awaiting_documents', 'awaiting_document_correction'].includes(workflowStatus);
    const isClientTurn = workflowStatus === 'awaiting_remaining_payment';

    const actionMessages: Record<string, { lawyerTitle: string; clientTitle: string; lawyerMsg: string; clientMsg: string }> = {
      'awaiting_lawyer_response': {
        lawyerTitle: '🔔 İşlem Sırası Sizde',
        clientTitle: '⏳ Avukat Yanıtı Bekleniyor',
        lawyerMsg: `${client.name} randevu talebinizi onaylamanızı bekliyor. Son tarih: ${formattedDeadline}`,
        clientMsg: `Randevu talebiniz Av. ${lawyer.name}'a iletildi. Avukat yanıtı bekleniyor.`,
      },
      'awaiting_remaining_payment': {
        lawyerTitle: '⏳ Müvekkil Ödemesi Bekleniyor',
        clientTitle: '🔔 İşlem Sırası Sizde - Ödeme Gerekli',
        lawyerMsg: `${client.name} kalan ödemeyi yapması bekleniyor.`,
        clientMsg: `Av. ${lawyer.name} randevunuzu onayladı! Kalan tutarı ödeyin. Son tarih: ${formattedDeadline}`,
      },
      'awaiting_documents': {
        lawyerTitle: '🔔 İşlem Sırası Sizde - Belge Yükleyin',
        clientTitle: '⏳ Avukat Belge Yüklemesi Bekleniyor',
        lawyerMsg: `${client.name} için zorunlu belgeleri yükleyin. Son tarih: ${formattedDeadline}`,
        clientMsg: `Avukatınız Av. ${lawyer.name} dava belgelerini yükleyecek.`,
      },
      'awaiting_admin_approval': {
        lawyerTitle: '⏳ Admin Onayı Bekleniyor',
        clientTitle: '⏳ Admin Onayı Bekleniyor',
        lawyerMsg: `Yüklediğiniz belgeler admin tarafından inceleniyor.`,
        clientMsg: `Dava belgeleriniz admin tarafından inceleniyor.`,
      },
      'awaiting_document_correction': {
        lawyerTitle: '🔔 İşlem Sırası Sizde - Belge Düzeltme',
        clientTitle: '⏳ Avukat Belge Düzeltmesi Bekleniyor',
        lawyerMsg: `Bazı belgeleriniz reddedildi. Düzeltip tekrar yükleyin. Son tarih: ${formattedDeadline}`,
        clientMsg: `Avukatınız belgeleri düzeltiyor.`,
      },
    };

    const messages = actionMessages[workflowStatus];
    if (!messages) return;

    // Create notifications
    const notifications = [];

    // Lawyer notification
    notifications.push({
      user_id: lawyer.user_id,
      title: messages.lawyerTitle,
      message: messages.lawyerMsg,
      type: isLawyerTurn ? 'action_required' : 'info',
      related_id: appointmentId,
      related_type: 'appointment',
    });

    // Client notification  
    notifications.push({
      user_id: client.user_id,
      title: messages.clientTitle,
      message: messages.clientMsg,
      type: isClientTurn ? 'action_required' : 'info',
      related_id: appointmentId,
      related_type: 'appointment',
    });

    await supabase.from("notifications").insert(notifications);

    // Send email to the person whose turn it is
    const emailRecipient = isLawyerTurn ? lawyer : client;
    const emailTitle = isLawyerTurn ? messages.lawyerTitle : messages.clientTitle;
    const emailMessage = isLawyerTurn ? messages.lawyerMsg : messages.clientMsg;

    // Get email from auth
    const { data: userData } = await supabase.auth.admin.getUserById(emailRecipient.user_id);
    const email = userData?.user?.email;

    if (email) {
      await supabase.functions.invoke('send-email-notification', {
        body: {
          to: email,
          subject: emailTitle.replace('🔔 ', '').replace('⏳ ', ''),
          template: 'action_required',
          data: {
            recipientName: emailRecipient.name,
            actionTitle: emailTitle,
            actionDescription: emailMessage,
            otherPartyLabel: isLawyerTurn ? 'Müvekkil' : 'Avukat',
            otherPartyName: isLawyerTurn ? client.name : lawyer.name,
            deadline: formattedDeadline,
            remainingTime: deadline ? 'Detaylar için paneli ziyaret edin' : '',
            dashboardUrl: isLawyerTurn ? 'https://avukatimdan.com/avukat-dashboard' : 'https://avukatimdan.com/musvekkil-dashboard',
          }
        }
      });
    }
  } catch (error) {
    console.error('Error sending workflow notifications:', error);
  }
};

// Log workflow history
export const logWorkflowHistory = async (
  appointmentId: string,
  fromStatus: string | null,
  toStatus: string,
  action: string,
  actionBy: string,
  actionByUserId: string | null = null,
  reason: string | null = null,
  amount: number | null = null,
  metadata: Record<string, any> = {}
) => {
  return await supabase.from("appointment_workflow_history").insert({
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

// Calculate deadline
const calculateDeadline = (hours: number): string => {
  const deadline = new Date();
  deadline.setHours(deadline.getHours() + hours);
  return deadline.toISOString();
};

// Step 1: Client pays deposit - starts workflow
export const initiateWorkflow = async (appointmentId: string, clientId: string) => {
  const deadline = calculateDeadline(DEADLINES.LAWYER_RESPONSE_HOURS);
  
  await supabase
    .from("appointments")
    .update({
      workflow_status: "awaiting_lawyer_response",
      deposit_paid_at: new Date().toISOString(),
      lawyer_response_deadline: deadline,
      payment_status: "deposit_paid",
    })
    .eq("id", appointmentId);

  // Create deposit transaction
  await supabase.from("payment_transactions").insert({
    client_id: clientId,
    appointment_id: appointmentId,
    amount: DEPOSIT_AMOUNT,
    transaction_type: "deposit",
    status: "completed",
    description: "Randevu depozitosu",
  });

  await logWorkflowHistory(
    appointmentId,
    "deposit_pending",
    "awaiting_lawyer_response",
    "deposit_paid",
    "client",
    null,
    null,
    DEPOSIT_AMOUNT
  );

  // Send notifications to both parties
  await sendWorkflowNotifications(appointmentId, "awaiting_lawyer_response", deadline);

  return { success: true };
};

// Step 2a: Lawyer accepts - move to remaining payment
export const lawyerAcceptsAppointment = async (
  appointmentId: string,
  lawyerId: string,
  lawyerUserId: string,
  consultationType: string
) => {
  const appointment = await supabase
    .from("appointments")
    .select("price, workflow_status")
    .eq("id", appointmentId)
    .single();

  if (appointment.error || !appointment.data) {
    throw new Error("Randevu bulunamadı");
  }

  // Check if it's consultation (no documents needed)
  const isConsultation = consultationType === "danismanlik" || consultationType === "online";

  if (isConsultation) {
    // For consultation, skip directly to confirmed
    await supabase
      .from("appointments")
      .update({
        status: "confirmed",
        workflow_status: "completed",
        payment_status: "paid",
      })
      .eq("id", appointmentId);

    await logWorkflowHistory(
      appointmentId,
      "awaiting_lawyer_response",
      "completed",
      "lawyer_accepted_consultation",
      "lawyer",
      lawyerUserId,
      "Danışmanlık hizmeti onaylandı"
    );
  } else {
    // For case services, need remaining payment
    const deadline = calculateDeadline(DEADLINES.CLIENT_PAYMENT_HOURS);
    
    await supabase
      .from("appointments")
      .update({
        status: "confirmed",
        workflow_status: "awaiting_remaining_payment",
        remaining_payment_deadline: deadline,
      })
      .eq("id", appointmentId);

    await logWorkflowHistory(
      appointmentId,
      "awaiting_lawyer_response",
      "awaiting_remaining_payment",
      "lawyer_accepted",
      "lawyer",
      lawyerUserId,
      "Avukat talebi kabul etti"
    );
  }

  return { success: true, isConsultation };
};

// Step 2b: Lawyer rejects - refund deposit
export const lawyerRejectsAppointment = async (
  appointmentId: string,
  lawyerId: string,
  lawyerUserId: string,
  clientId: string,
  reason: string = "Avukat tarafından reddedildi"
) => {
  // Cancel appointment
  await supabase
    .from("appointments")
    .update({
      status: "cancelled",
      workflow_status: "cancelled",
      cancellation_reason: reason,
      cancelled_by: "lawyer",
    })
    .eq("id", appointmentId);

  // Refund deposit
  await supabase.from("payment_transactions").insert({
    client_id: clientId,
    appointment_id: appointmentId,
    amount: DEPOSIT_AMOUNT,
    transaction_type: "refund",
    status: "completed",
    description: `Avukat reddetti - Depozito iadesi`,
    metadata: { reason, lawyer_id: lawyerId },
  });

  // Record rejection
  await supabase.rpc("record_lawyer_rejection", { p_lawyer_id: lawyerId });

  await logWorkflowHistory(
    appointmentId,
    "awaiting_lawyer_response",
    "cancelled",
    "lawyer_rejected",
    "lawyer",
    lawyerUserId,
    reason,
    DEPOSIT_AMOUNT
  );

  return { success: true };
};

// Step 3: Client pays remaining amount
export const clientPaysRemaining = async (
  appointmentId: string,
  clientId: string,
  remainingAmount: number
) => {
  const deadline = calculateDeadline(DEADLINES.DOCUMENT_UPLOAD_HOURS);
  
  await supabase
    .from("appointments")
    .update({
      workflow_status: "awaiting_documents",
      document_upload_deadline: deadline,
      payment_status: "paid",
    })
    .eq("id", appointmentId);

  // Create remaining payment transaction
  await supabase.from("payment_transactions").insert({
    client_id: clientId,
    appointment_id: appointmentId,
    amount: remainingAmount,
    transaction_type: "session_payment",
    status: "completed",
    description: "Kalan hizmet ücreti",
  });

  await logWorkflowHistory(
    appointmentId,
    "awaiting_remaining_payment",
    "awaiting_documents",
    "remaining_paid",
    "client",
    null,
    null,
    remainingAmount
  );

  return { success: true };
};

// Step 4: Lawyer uploads documents - moves to admin approval
export const lawyerUploadsDocuments = async (
  appointmentId: string,
  lawyerUserId: string
) => {
  const deadline = calculateDeadline(DEADLINES.ADMIN_APPROVAL_HOURS);
  
  await supabase
    .from("appointments")
    .update({
      workflow_status: "awaiting_admin_approval",
      admin_approval_deadline: deadline,
    })
    .eq("id", appointmentId);

  await logWorkflowHistory(
    appointmentId,
    "awaiting_documents",
    "awaiting_admin_approval",
    "documents_uploaded",
    "lawyer",
    lawyerUserId
  );

  return { success: true };
};

// Step 5a: Admin approves documents - release payment
export const adminApprovesDocuments = async (
  appointmentId: string,
  adminUserId: string
) => {
  // Get appointment details
  const { data: appointment } = await supabase
    .from("appointments")
    .select("grand_total, lawyer_net_amount, lawyer_id, client_id")
    .eq("id", appointmentId)
    .single();

  if (!appointment) throw new Error("Randevu bulunamadı");

  // Update appointment
  await supabase
    .from("appointments")
    .update({
      workflow_status: "completed",
      status: "completed",
      documents_verified: true,
      payment_release_status: "released",
    })
    .eq("id", appointmentId);

  // Create payment release transaction (to lawyer)
  await supabase.from("payment_transactions").insert({
    client_id: appointment.client_id,
    appointment_id: appointmentId,
    amount: appointment.grand_total ?? appointment.lawyer_net_amount,
    transaction_type: "withdrawal",
    status: "completed",
    description: "Avukata ödeme aktarıldı",
    metadata: { lawyer_id: appointment.lawyer_id, released_by: adminUserId },
  });

  await logWorkflowHistory(
    appointmentId,
    "awaiting_admin_approval",
    "completed",
    "admin_approved",
    "admin",
    adminUserId,
    "Belgeler onaylandı, ödeme aktarıldı",
    appointment.grand_total ?? appointment.lawyer_net_amount
  );

  return { success: true };
};

// Step 5b: Admin rejects documents - lawyer must fix
export const adminRejectsDocuments = async (
  appointmentId: string,
  adminUserId: string,
  reason: string
) => {
  const deadline = calculateDeadline(DEADLINES.DOCUMENT_CORRECTION_HOURS);
  
  await supabase
    .from("appointments")
    .update({
      workflow_status: "awaiting_document_correction",
      document_correction_deadline: deadline,
    })
    .eq("id", appointmentId);

  // Update document status
  await supabase
    .from("lawyer_case_documents")
    .update({
      verification_status: "rejected",
      verification_notes: reason,
      last_rejection_reason: reason,
    })
    .eq("appointment_id", appointmentId)
    .eq("verification_status", "pending");

  await logWorkflowHistory(
    appointmentId,
    "awaiting_admin_approval",
    "awaiting_document_correction",
    "admin_rejected_documents",
    "admin",
    adminUserId,
    reason
  );

  return { success: true };
};

// Step 5c: Lawyer fixes documents - back to admin approval
export const lawyerFixesDocuments = async (
  appointmentId: string,
  lawyerUserId: string
) => {
  const deadline = calculateDeadline(DEADLINES.ADMIN_APPROVAL_HOURS);

  await supabase
    .from("appointments")
    .update({
      workflow_status: "awaiting_admin_approval",
      admin_approval_deadline: deadline,
      document_correction_deadline: null,
    })
    .eq("id", appointmentId);

  // Reset document status
  await supabase
    .from("lawyer_case_documents")
    .update({ verification_status: "pending" })
    .eq("appointment_id", appointmentId);

  await logWorkflowHistory(
    appointmentId,
    "awaiting_document_correction",
    "awaiting_admin_approval",
    "documents_corrected",
    "lawyer",
    lawyerUserId
  );

  return { success: true };
};

// Cancel appointment with refund calculation
export const cancelAppointment = async (
  appointmentId: string,
  cancelledBy: "client" | "lawyer" | "admin" | "system",
  userId: string | null,
  reason: string,
  clientId: string,
  currentStatus: string,
  totalPaid: number
) => {
  let refundAmount = 0;
  let penaltyAmount = 0;

  // Calculate refund based on who cancelled and at what stage
  if (cancelledBy === "lawyer" || cancelledBy === "system") {
    // Full refund if lawyer/system cancels
    refundAmount = totalPaid;
  } else if (cancelledBy === "client") {
    // Penalty if client cancels after lawyer accepted
    if (currentStatus === "awaiting_remaining_payment" || 
        currentStatus === "awaiting_documents" ||
        currentStatus === "awaiting_admin_approval") {
      penaltyAmount = DEPOSIT_AMOUNT * 0.5; // 50% penalty
      refundAmount = totalPaid - penaltyAmount;
    } else {
      refundAmount = totalPaid;
    }
  }

  // Update appointment
  await supabase
    .from("appointments")
    .update({
      status: "cancelled",
      workflow_status: "cancelled",
      cancellation_reason: reason,
      cancelled_by: cancelledBy,
      penalty_amount: penaltyAmount,
    })
    .eq("id", appointmentId);

  // Create refund transaction
  if (refundAmount > 0) {
    await supabase.from("payment_transactions").insert({
      client_id: clientId,
      appointment_id: appointmentId,
      amount: refundAmount,
      transaction_type: "refund",
      status: "completed",
      description: `İptal - ${penaltyAmount > 0 ? "Kısmi iade" : "Tam iade"}`,
      metadata: { 
        cancelled_by: cancelledBy, 
        reason, 
        penalty: penaltyAmount 
      },
    });
  }

  await logWorkflowHistory(
    appointmentId,
    currentStatus,
    "cancelled",
    "cancelled",
    cancelledBy,
    userId,
    reason,
    refundAmount,
    { penalty: penaltyAmount }
  );

  return { success: true, refundAmount, penaltyAmount };
};
