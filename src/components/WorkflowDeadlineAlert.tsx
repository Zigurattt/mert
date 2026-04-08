import { useState, useEffect } from 'react';
import { X, Clock, AlertTriangle, Bell, FileText, CreditCard, CheckCircle, User, ChevronRight, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { differenceInHours, differenceInDays, format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { motion, AnimatePresence } from 'framer-motion';

interface WorkflowAlert {
  appointmentId: string;
  workflowStatus: string;
  deadline: string;
  action: string;
  actionDescription: string;
  isMyTurn: boolean;
  otherPartyName: string;
  consultationType: string;
  grand_total: number;
}

interface WorkflowDeadlineAlertProps {
  userType: 'client' | 'lawyer';
  onNavigateToTab?: (tab: string) => void;
}

const getStatusInfo = (status: string, userType: 'client' | 'lawyer') => {
  const statusMap: Record<string, { 
    clientAction: string; 
    lawyerAction: string; 
    clientDesc: string; 
    lawyerDesc: string;
    icon: React.ReactNode;
    color: string;
  }> = {
    'awaiting_lawyer_response': {
      clientAction: 'Avukat yanıtı bekleniyor',
      lawyerAction: 'Randevuyu onaylayın veya reddedin',
      clientDesc: 'Avukatınız randevu talebinizi değerlendiriyor',
      lawyerDesc: 'Müvekkil depozito ödedi, lütfen randevuyu onaylayın veya reddedin',
      icon: <User className="h-4 w-4" />,
      color: 'text-blue-500'
    },
    'awaiting_remaining_payment': {
      clientAction: 'Kalan ödemeyi yapın',
      lawyerAction: 'Müvekkil ödemesi bekleniyor',
      clientDesc: 'Avukat randevuyu onayladı, lütfen kalan tutarı ödeyin',
      lawyerDesc: 'Müvekkiliniz kalan ödemeyi yapması bekleniyor',
      icon: <CreditCard className="h-4 w-4" />,
      color: 'text-green-500'
    },
    'awaiting_documents': {
      clientAction: 'Avukat belge yüklemesi bekleniyor',
      lawyerAction: 'Zorunlu belgeleri yükleyin',
      clientDesc: 'Avukatınız UYAP belgelerini yüklemesi bekleniyor',
      lawyerDesc: 'Vekalet, Tensip Tutanağı ve Taraf Bilgileri belgelerini yükleyin',
      icon: <FileText className="h-4 w-4" />,
      color: 'text-orange-500'
    },
    'awaiting_admin_approval': {
      clientAction: 'Admin onayı bekleniyor',
      lawyerAction: 'Admin onayı bekleniyor',
      clientDesc: 'Belgeler admin tarafından inceleniyor',
      lawyerDesc: 'Yüklediğiniz belgeler admin tarafından doğrulanıyor',
      icon: <CheckCircle className="h-4 w-4" />,
      color: 'text-purple-500'
    },
    'awaiting_document_correction': {
      clientAction: 'Avukat belge düzeltmesi bekleniyor',
      lawyerAction: 'Belgeleri düzeltin ve tekrar yükleyin',
      clientDesc: 'Admin bazı belgeleri reddetti, avukat düzeltmesi bekleniyor',
      lawyerDesc: 'Bazı belgeler reddedildi, lütfen düzeltip tekrar yükleyin',
      icon: <AlertTriangle className="h-4 w-4" />,
      color: 'text-red-500'
    },
  };

  const info = statusMap[status];
  if (!info) return null;

  return {
    action: userType === 'client' ? info.clientAction : info.lawyerAction,
    description: userType === 'client' ? info.clientDesc : info.lawyerDesc,
    icon: info.icon,
    color: info.color,
    isMyTurn: userType === 'client' 
      ? status === 'awaiting_remaining_payment'
      : ['awaiting_lawyer_response', 'awaiting_documents', 'awaiting_document_correction'].includes(status)
  };
};

const getDeadlineField = (status: string): string | null => {
  const deadlineMap: Record<string, string> = {
    'awaiting_lawyer_response': 'lawyer_response_deadline',
    'awaiting_remaining_payment': 'remaining_payment_deadline',
    'awaiting_documents': 'document_upload_deadline',
    'awaiting_admin_approval': 'admin_approval_deadline',
    'awaiting_document_correction': 'document_correction_deadline',
  };
  return deadlineMap[status] || null;
};

export const WorkflowDeadlineAlert = ({ userType, onNavigateToTab }: WorkflowDeadlineAlertProps) => {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<WorkflowAlert[]>([]);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (user) {
      fetchActiveWorkflows();
      const interval = setInterval(fetchActiveWorkflows, 60000); // Refresh every minute
      return () => clearInterval(interval);
    }
  }, [user, userType]);

  const fetchActiveWorkflows = async () => {
    try {
      let query = supabase
        .from('appointments')
        .select(`
          id,
          workflow_status,
          lawyer_response_deadline,
          remaining_payment_deadline,
          document_upload_deadline,
          admin_approval_deadline,
          document_correction_deadline,
          consultation_type,
          lawyer_net_amount,
          grand_total,
          client_id,
          lawyer_id,
          clients!inner(name, user_id),
          lawyers!inner(name, user_id)
        `)
        .in('workflow_status', [
          'awaiting_lawyer_response',
          'awaiting_remaining_payment',
          'awaiting_documents',
          'awaiting_admin_approval',
          'awaiting_document_correction'
        ]);

      if (userType === 'client') {
        query = query.eq('clients.user_id', user?.id);
      } else {
        query = query.eq('lawyers.user_id', user?.id);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching workflows:', error);
        return;
      }

      const mappedAlerts: WorkflowAlert[] = (data || []).map((apt: any) => {
        const statusInfo = getStatusInfo(apt.workflow_status, userType);
        const deadlineField = getDeadlineField(apt.workflow_status);
        const deadline = deadlineField ? apt[deadlineField] : null;

        return {
          appointmentId: apt.id,
          workflowStatus: apt.workflow_status,
          deadline: deadline,
          action: statusInfo?.action || '',
          actionDescription: statusInfo?.description || '',
          isMyTurn: statusInfo?.isMyTurn || false,
          otherPartyName: userType === 'client' ? apt.lawyers?.name : apt.clients?.name,
          consultationType: apt.consultation_type,
          grand_total: apt.grand_total ?? apt.lawyer_net_amount ?? 0,
        };
      }).filter((alert: WorkflowAlert) => alert.deadline && !dismissedIds.includes(alert.appointmentId));

      setAlerts(mappedAlerts);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const dismissAlert = (e: React.MouseEvent, appointmentId: string) => {
    e.stopPropagation();
    setDismissedIds(prev => [...prev, appointmentId]);
  };

  const handleAlertClick = (alert: WorkflowAlert) => {
    // Navigate to relevant tab based on workflow status
    if (onNavigateToTab) {
      if (alert.workflowStatus === 'awaiting_remaining_payment') {
        onNavigateToTab('randevular');
      } else if (['awaiting_documents', 'awaiting_document_correction'].includes(alert.workflowStatus)) {
        onNavigateToTab('mesajlar');
      } else {
        onNavigateToTab('randevular');
      }
    }
    setExpanded(false);
  };

  const getRemainingTime = (deadline: string) => {
    const deadlineDate = new Date(deadline);
    const now = new Date();
    const hoursLeft = differenceInHours(deadlineDate, now);
    const daysLeft = differenceInDays(deadlineDate, now);

    if (hoursLeft <= 0) {
      return { text: 'Süre doldu!', isUrgent: true, isExpired: true };
    }
    if (hoursLeft < 24) {
      return { text: `${hoursLeft} saat kaldı`, isUrgent: true, isExpired: false };
    }
    return { text: `${daysLeft} gün kaldı`, isUrgent: daysLeft <= 1, isExpired: false };
  };

  if (alerts.length === 0) return null;

  const myTurnAlerts = alerts.filter(a => a.isMyTurn);
  const urgentAlerts = alerts.filter(a => {
    const remaining = getRemainingTime(a.deadline);
    return remaining.isUrgent;
  });

  return (
    <AnimatePresence mode="wait">
      {!expanded ? (
        /* Collapsed - Small pulse icon */
        <motion.div
          key="collapsed"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
          className="fixed top-20 right-4 z-50 cursor-pointer"
          onClick={() => setExpanded(true)}
        >
          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className={`p-2 rounded-full shadow-lg ${
              urgentAlerts.length > 0 
                ? 'bg-red-500' 
                : myTurnAlerts.length > 0 
                  ? 'bg-blue-500'
                  : 'bg-zinc-800'
            }`}
          >
            <Heart className="h-4 w-4 text-white" fill="currentColor" />
          </motion.div>
          {alerts.length > 0 && (
            <span className="absolute -top-1 -right-1 h-4 w-4 bg-zinc-900 rounded-full flex items-center justify-center">
              <span className="text-[10px] text-white font-bold">{alerts.length}</span>
            </span>
          )}
        </motion.div>
      ) : (
        /* Expanded Alerts */
        <motion.div
          key="expanded"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          className="fixed top-16 right-4 z-50 w-80 max-w-[calc(100vw-2rem)]"
        >
          <div className="bg-zinc-900 rounded-xl border border-zinc-700 shadow-xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-800">
              <h3 className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-zinc-400" />
                Aktif İşlemler
                <Badge className="bg-zinc-800 text-zinc-300 text-[10px] px-1.5 py-0 border-0 ml-1">
                  {alerts.length}
                </Badge>
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setExpanded(false)}
                className="h-5 w-5 p-0 text-zinc-500 hover:text-white hover:bg-zinc-800"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>

            {/* Alerts List */}
            <div className="max-h-[60vh] overflow-y-auto scrollbar-thin">
              {alerts.map((alert, index) => {
                const remaining = getRemainingTime(alert.deadline);
                const statusInfo = getStatusInfo(alert.workflowStatus, userType);

                return (
                  <motion.div
                    key={alert.appointmentId}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => handleAlertClick(alert)}
                    className={`px-3 py-2.5 border-b border-zinc-800/50 last:border-0 cursor-pointer hover:bg-zinc-800/50 transition-colors ${
                      remaining.isExpired 
                        ? 'bg-red-950/30' 
                        : remaining.isUrgent 
                          ? 'bg-orange-950/20'
                          : alert.isMyTurn
                            ? 'bg-blue-950/20'
                            : ''
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <div className={`p-1 rounded-md mt-0.5 ${
                        remaining.isExpired 
                          ? 'bg-red-500/20' 
                          : remaining.isUrgent 
                            ? 'bg-orange-500/20'
                            : 'bg-zinc-800'
                      }`}>
                        <span className={`${statusInfo?.color || 'text-zinc-400'}`}>
                          {statusInfo?.icon}
                        </span>
                      </div>
                      
                      <div className="flex-1 min-w-0 space-y-1">
                        {/* Badges Row */}
                        <div className="flex items-center gap-1 flex-wrap">
                          {alert.isMyTurn && (
                            <Badge className="bg-blue-600 text-white text-[10px] px-1.5 py-0 border-0">
                              Sıra Sizde
                            </Badge>
                          )}
                          {remaining.isUrgent && !remaining.isExpired && (
                            <Badge className="bg-orange-600 text-white text-[10px] px-1.5 py-0 border-0">
                              Acil
                            </Badge>
                          )}
                          {remaining.isExpired && (
                            <Badge className="bg-red-600 text-white text-[10px] px-1.5 py-0 border-0">
                              Süre Doldu
                            </Badge>
                          )}
                        </div>

                        {/* Action */}
                        <p className="text-xs font-medium text-white leading-tight">
                          {alert.action}
                        </p>

                        {/* Other Party & Deadline */}
                        <div className="flex items-center justify-between gap-2 text-[10px]">
                          <span className="text-zinc-500 truncate">
                            {userType === 'client' ? 'Av.' : ''} {alert.otherPartyName}
                          </span>
                          <span className={`flex items-center gap-1 shrink-0 ${
                            remaining.isExpired ? 'text-red-400' : remaining.isUrgent ? 'text-orange-400' : 'text-zinc-400'
                          }`}>
                            <Clock className="h-3 w-3" />
                            {remaining.text}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <ChevronRight className="h-4 w-4 text-zinc-500" />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => dismissAlert(e, alert.appointmentId)}
                          className="h-5 w-5 p-0 text-zinc-600 hover:text-white hover:bg-zinc-800"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
