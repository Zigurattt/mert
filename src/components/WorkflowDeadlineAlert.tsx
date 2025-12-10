import { useState, useEffect } from 'react';
import { X, Clock, AlertTriangle, Bell, FileText, CreditCard, CheckCircle, User } from 'lucide-react';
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
  price: number;
}

interface WorkflowDeadlineAlertProps {
  userType: 'client' | 'lawyer';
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

export const WorkflowDeadlineAlert = ({ userType }: WorkflowDeadlineAlertProps) => {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<WorkflowAlert[]>([]);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(true);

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
          price,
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
          price: apt.price,
        };
      }).filter((alert: WorkflowAlert) => alert.deadline && !dismissedIds.includes(alert.appointmentId));

      setAlerts(mappedAlerts);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const dismissAlert = (appointmentId: string) => {
    setDismissedIds(prev => [...prev, appointmentId]);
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
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="fixed top-20 right-4 z-50 max-w-md w-full"
      >
        {/* Collapsed Header */}
        {!expanded && (
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="cursor-pointer"
            onClick={() => setExpanded(true)}
          >
            <Card className={`p-3 ${urgentAlerts.length > 0 ? 'bg-red-500/20 border-red-500/50' : 'bg-orange-500/20 border-orange-500/50'} backdrop-blur-lg`}>
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${urgentAlerts.length > 0 ? 'bg-red-500/30' : 'bg-orange-500/30'} animate-pulse`}>
                  <Bell className={`h-5 w-5 ${urgentAlerts.length > 0 ? 'text-red-400' : 'text-orange-400'}`} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">
                    {myTurnAlerts.length > 0 
                      ? `${myTurnAlerts.length} işlem sizin sıranızda`
                      : `${alerts.length} aktif işlem`
                    }
                  </p>
                  {urgentAlerts.length > 0 && (
                    <p className="text-xs text-red-400">
                      {urgentAlerts.length} acil işlem var!
                    </p>
                  )}
                </div>
                <Badge variant="secondary" className="bg-white/20">
                  {alerts.length}
                </Badge>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Expanded Alerts */}
        {expanded && (
          <div className="space-y-2">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Aktif İşlemler
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setExpanded(false)}
                className="h-6 w-6 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {alerts.map((alert) => {
              const remaining = getRemainingTime(alert.deadline);
              const statusInfo = getStatusInfo(alert.workflowStatus, userType);

              return (
                <motion.div
                  key={alert.appointmentId}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <Card 
                    className={`p-4 backdrop-blur-lg border ${
                      remaining.isExpired 
                        ? 'bg-red-500/20 border-red-500/50' 
                        : remaining.isUrgent 
                          ? 'bg-orange-500/20 border-orange-500/50'
                          : alert.isMyTurn
                            ? 'bg-blue-500/20 border-blue-500/50'
                            : 'bg-card/80 border-border'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 space-y-2">
                        {/* Header */}
                        <div className="flex items-center gap-2">
                          <div className={`p-1.5 rounded-full bg-white/10 ${statusInfo?.color}`}>
                            {statusInfo?.icon}
                          </div>
                          {alert.isMyTurn && (
                            <Badge variant="default" className="bg-primary text-primary-foreground text-xs">
                              Sıra Sizde
                            </Badge>
                          )}
                          {remaining.isUrgent && !remaining.isExpired && (
                            <Badge variant="destructive" className="text-xs animate-pulse">
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              Acil
                            </Badge>
                          )}
                          {remaining.isExpired && (
                            <Badge variant="destructive" className="text-xs">
                              Süre Doldu
                            </Badge>
                          )}
                        </div>

                        {/* Action */}
                        <p className="font-medium text-sm text-foreground">
                          {alert.action}
                        </p>

                        {/* Description */}
                        <p className="text-xs text-muted-foreground">
                          {alert.actionDescription}
                        </p>

                        {/* Other Party */}
                        <p className="text-xs text-muted-foreground">
                          {userType === 'client' ? 'Avukat' : 'Müvekkil'}: <span className="text-foreground">{alert.otherPartyName}</span>
                        </p>

                        {/* Deadline */}
                        <div className={`flex items-center gap-2 text-sm font-medium ${
                          remaining.isExpired ? 'text-red-400' : remaining.isUrgent ? 'text-orange-400' : 'text-muted-foreground'
                        }`}>
                          <Clock className="h-4 w-4" />
                          <span>{remaining.text}</span>
                          {!remaining.isExpired && (
                            <span className="text-xs text-muted-foreground">
                              ({format(new Date(alert.deadline), 'dd MMM HH:mm', { locale: tr })})
                            </span>
                          )}
                        </div>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => dismissAlert(alert.appointmentId)}
                        className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};
