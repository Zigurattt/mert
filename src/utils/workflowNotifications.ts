import { supabase } from '@/integrations/supabase/client';
import { format, differenceInHours, differenceInDays } from 'date-fns';
import { tr } from 'date-fns/locale';

interface WorkflowNotificationData {
  appointmentId: string;
  workflowStatus: string;
  clientId: string;
  lawyerId: string;
  clientName: string;
  clientEmail: string;
  lawyerName: string;
  lawyerEmail: string;
  deadline: string;
  price: number;
}

const getActionInfo = (status: string, userType: 'client' | 'lawyer') => {
  const actionMap: Record<string, {
    clientTitle: string;
    lawyerTitle: string;
    clientDesc: string;
    lawyerDesc: string;
    clientWarning: string;
    lawyerWarning: string;
  }> = {
    'awaiting_lawyer_response': {
      clientTitle: 'Avukat yanıtı bekleniyor',
      lawyerTitle: 'Randevu talebini onaylayın',
      clientDesc: 'Avukatınız randevu talebinizi değerlendiriyor',
      lawyerDesc: 'Müvekkil depozito ödedi, lütfen randevuyu onaylayın veya reddedin',
      clientWarning: 'Süre dolarsa depozito iade edilecek ve başka avukat arayabilirsiniz',
      lawyerWarning: 'Süre dolarsa randevu otomatik iptal edilecek ve ret sayınıza eklenecek'
    },
    'awaiting_remaining_payment': {
      clientTitle: 'Kalan ödemeyi tamamlayın',
      lawyerTitle: 'Müvekkil ödeme yapacak',
      clientDesc: 'Avukat randevuyu onayladı, kalan tutarı ödemeniz gerekiyor',
      lawyerDesc: 'Müvekkiliniz kalan ödemeyi yapması bekleniyor',
      clientWarning: 'Süre dolarsa randevu iptal edilecek ve depozito kesintiye uğrayabilir',
      lawyerWarning: 'Süre dolarsa randevu iptal edilecek'
    },
    'awaiting_documents': {
      clientTitle: 'Avukat belge yükleyecek',
      lawyerTitle: 'Zorunlu belgeleri yükleyin',
      clientDesc: 'Avukatınız UYAP belgelerini yüklemesi bekleniyor',
      lawyerDesc: 'Vekalet, Tensip Tutanağı ve Taraf Bilgileri belgelerini yükleyin',
      clientWarning: 'Süre dolarsa tam iade alacaksınız',
      lawyerWarning: 'Süre dolarsa ceza uygulanacak ve müvekkile iade yapılacak'
    },
    'awaiting_document_correction': {
      clientTitle: 'Avukat belge düzeltecek',
      lawyerTitle: 'Belgeleri düzeltin',
      clientDesc: 'Admin bazı belgeleri reddetti, avukat düzeltmesi bekleniyor',
      lawyerDesc: 'Reddedilen belgeleri düzeltip tekrar yükleyin',
      clientWarning: 'Süre dolarsa tam iade alacaksınız',
      lawyerWarning: 'Süre dolarsa ceza uygulanacak ve müvekkile iade yapılacak'
    }
  };

  const info = actionMap[status];
  if (!info) return null;

  return {
    title: userType === 'client' ? info.clientTitle : info.lawyerTitle,
    description: userType === 'client' ? info.clientDesc : info.lawyerDesc,
    warning: userType === 'client' ? info.clientWarning : info.lawyerWarning
  };
};

const getRemainingTimeText = (deadline: string): { text: string; isUrgent: boolean } => {
  const deadlineDate = new Date(deadline);
  const now = new Date();
  const hoursLeft = differenceInHours(deadlineDate, now);
  const daysLeft = differenceInDays(deadlineDate, now);

  if (hoursLeft <= 0) {
    return { text: 'Süre doldu!', isUrgent: true };
  }
  if (hoursLeft < 24) {
    return { text: `${hoursLeft} saat`, isUrgent: true };
  }
  return { text: `${daysLeft} gün`, isUrgent: daysLeft <= 1 };
};

// Send notification when workflow status changes
export const sendWorkflowNotification = async (data: WorkflowNotificationData) => {
  const isLawyerTurn = ['awaiting_lawyer_response', 'awaiting_documents', 'awaiting_document_correction'].includes(data.workflowStatus);
  const isClientTurn = data.workflowStatus === 'awaiting_remaining_payment';

  const remaining = getRemainingTimeText(data.deadline);
  const formattedDeadline = format(new Date(data.deadline), 'dd MMMM yyyy HH:mm', { locale: tr });

  // Send to the person whose turn it is
  if (isLawyerTurn) {
    const actionInfo = getActionInfo(data.workflowStatus, 'lawyer');
    if (actionInfo) {
      // Create in-app notification
      await supabase.from('notifications').insert({
        user_id: (await supabase.from('lawyers').select('user_id').eq('id', data.lawyerId).single()).data?.user_id,
        title: '🔔 İşlem Sırası Sizde',
        message: `${actionInfo.title} - ${data.clientName} | Kalan: ${remaining.text}`,
        type: 'action_required',
        related_id: data.appointmentId,
        related_type: 'appointment'
      });

      // Send email
      await supabase.functions.invoke('send-email-notification', {
        body: {
          to: data.lawyerEmail,
          subject: `🔔 İşlem Sırası Sizde: ${actionInfo.title}`,
          template: remaining.isUrgent ? 'deadline_warning' : 'action_required',
          data: {
            recipientName: data.lawyerName,
            actionTitle: actionInfo.title,
            actionDescription: actionInfo.description,
            otherPartyLabel: 'Müvekkil',
            otherPartyName: data.clientName,
            deadline: formattedDeadline,
            remainingTime: remaining.text,
            isUrgent: remaining.isUrgent,
            warningMessage: actionInfo.warning,
            dashboardUrl: 'https://avukatimdan.com/avukat-dashboard'
          }
        }
      });
    }
  }

  if (isClientTurn) {
    const actionInfo = getActionInfo(data.workflowStatus, 'client');
    if (actionInfo) {
      // Create in-app notification
      await supabase.from('notifications').insert({
        user_id: (await supabase.from('clients').select('user_id').eq('id', data.clientId).single()).data?.user_id,
        title: '🔔 İşlem Sırası Sizde',
        message: `${actionInfo.title} - Av. ${data.lawyerName} | Kalan: ${remaining.text}`,
        type: 'action_required',
        related_id: data.appointmentId,
        related_type: 'appointment'
      });

      // Send email
      await supabase.functions.invoke('send-email-notification', {
        body: {
          to: data.clientEmail,
          subject: `🔔 İşlem Sırası Sizde: ${actionInfo.title}`,
          template: remaining.isUrgent ? 'deadline_warning' : 'action_required',
          data: {
            recipientName: data.clientName,
            actionTitle: actionInfo.title,
            actionDescription: actionInfo.description,
            otherPartyLabel: 'Avukat',
            otherPartyName: data.lawyerName,
            deadline: formattedDeadline,
            remainingTime: remaining.text,
            isUrgent: remaining.isUrgent,
            warningMessage: actionInfo.warning,
            dashboardUrl: 'https://avukatimdan.com/musvekkil-dashboard'
          }
        }
      });
    }
  }

  // Also notify the other party that they're waiting
  if (isLawyerTurn) {
    const actionInfo = getActionInfo(data.workflowStatus, 'client');
    if (actionInfo) {
      await supabase.from('notifications').insert({
        user_id: (await supabase.from('clients').select('user_id').eq('id', data.clientId).single()).data?.user_id,
        title: '⏳ Bekleme Durumu',
        message: `${actionInfo.title} - Av. ${data.lawyerName}`,
        type: 'info',
        related_id: data.appointmentId,
        related_type: 'appointment'
      });
    }
  }

  if (isClientTurn) {
    const actionInfo = getActionInfo(data.workflowStatus, 'lawyer');
    if (actionInfo) {
      await supabase.from('notifications').insert({
        user_id: (await supabase.from('lawyers').select('user_id').eq('id', data.lawyerId).single()).data?.user_id,
        title: '⏳ Bekleme Durumu',
        message: `${actionInfo.title} - ${data.clientName}`,
        type: 'info',
        related_id: data.appointmentId,
        related_type: 'appointment'
      });
    }
  }
};

// Send deadline warning when time is running low
export const sendDeadlineWarning = async (data: WorkflowNotificationData) => {
  const isLawyerTurn = ['awaiting_lawyer_response', 'awaiting_documents', 'awaiting_document_correction'].includes(data.workflowStatus);
  const isClientTurn = data.workflowStatus === 'awaiting_remaining_payment';

  const remaining = getRemainingTimeText(data.deadline);
  const formattedDeadline = format(new Date(data.deadline), 'dd MMMM yyyy HH:mm', { locale: tr });

  if (isLawyerTurn) {
    const actionInfo = getActionInfo(data.workflowStatus, 'lawyer');
    if (actionInfo) {
      // Create urgent notification
      await supabase.from('notifications').insert({
        user_id: (await supabase.from('lawyers').select('user_id').eq('id', data.lawyerId).single()).data?.user_id,
        title: '⚠️ ACİL: Süre Dolmak Üzere!',
        message: `${actionInfo.title} için son ${remaining.text}! - ${data.clientName}`,
        type: 'deadline_warning',
        related_id: data.appointmentId,
        related_type: 'appointment'
      });

      // Send urgent email
      await supabase.functions.invoke('send-email-notification', {
        body: {
          to: data.lawyerEmail,
          subject: `⚠️ ACİL: ${actionInfo.title} için son ${remaining.text}!`,
          template: 'deadline_warning',
          data: {
            recipientName: data.lawyerName,
            actionTitle: actionInfo.title,
            actionDescription: actionInfo.description,
            otherPartyLabel: 'Müvekkil',
            otherPartyName: data.clientName,
            deadline: formattedDeadline,
            remainingTime: remaining.text,
            warningMessage: actionInfo.warning,
            dashboardUrl: 'https://avukatimdan.com/avukat-dashboard'
          }
        }
      });
    }
  }

  if (isClientTurn) {
    const actionInfo = getActionInfo(data.workflowStatus, 'client');
    if (actionInfo) {
      await supabase.from('notifications').insert({
        user_id: (await supabase.from('clients').select('user_id').eq('id', data.clientId).single()).data?.user_id,
        title: '⚠️ ACİL: Süre Dolmak Üzere!',
        message: `${actionInfo.title} için son ${remaining.text}! - Av. ${data.lawyerName}`,
        type: 'deadline_warning',
        related_id: data.appointmentId,
        related_type: 'appointment'
      });

      await supabase.functions.invoke('send-email-notification', {
        body: {
          to: data.clientEmail,
          subject: `⚠️ ACİL: ${actionInfo.title} için son ${remaining.text}!`,
          template: 'deadline_warning',
          data: {
            recipientName: data.clientName,
            actionTitle: actionInfo.title,
            actionDescription: actionInfo.description,
            otherPartyLabel: 'Avukat',
            otherPartyName: data.lawyerName,
            deadline: formattedDeadline,
            remainingTime: remaining.text,
            warningMessage: actionInfo.warning,
            dashboardUrl: 'https://avukatimdan.com/musvekkil-dashboard'
          }
        }
      });
    }
  }
};
