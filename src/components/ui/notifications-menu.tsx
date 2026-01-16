import React, { useState, useEffect } from "react";
import { Bell, Check, MessageSquare, Calendar, FileText, AlertTriangle, CreditCard, User, Clock, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { formatDistanceToNow, differenceInHours, differenceInDays } from "date-fns";
import { tr } from "date-fns/locale";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { NotificationButton } from "@/components/ui/notification-button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
  related_id?: string;
  related_type?: string;
}

interface WorkflowAlert {
  id: string;
  appointmentId: string;
  workflowStatus: string;
  deadline: string;
  action: string;
  actionDescription: string;
  isMyTurn: boolean;
  otherPartyName: string;
  consultationType: string;
  price: number;
  isUrgent: boolean;
  isExpired: boolean;
  remainingText: string;
}

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'message':
    case 'new_message':
      return <MessageSquare className="h-4 w-4 text-blue-500" />;
    case 'deadline':
    case 'case_deadline':
    case 'workflow':
      return <Calendar className="h-4 w-4 text-orange-500" />;
    case 'application':
    case 'application_received':
      return <FileText className="h-4 w-4 text-purple-500" />;
    case 'warning':
    case 'profile_incomplete':
      return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
    case 'case_update':
    case 'case_assigned':
      return <FileText className="h-4 w-4 text-green-500" />;
    case 'payment':
      return <CreditCard className="h-4 w-4 text-emerald-500" />;
    default:
      return <Bell className="h-4 w-4 text-muted-foreground" />;
  }
};

const getNotificationColor = (type: string) => {
  switch (type) {
    case 'message':
    case 'new_message':
      return 'bg-blue-500/10 border-blue-500/20';
    case 'deadline':
    case 'case_deadline':
    case 'workflow':
      return 'bg-orange-500/10 border-orange-500/20';
    case 'application':
    case 'application_received':
      return 'bg-purple-500/10 border-purple-500/20';
    case 'warning':
    case 'profile_incomplete':
      return 'bg-yellow-500/10 border-yellow-500/20';
    case 'case_update':
    case 'case_assigned':
      return 'bg-green-500/10 border-green-500/20';
    case 'payment':
      return 'bg-emerald-500/10 border-emerald-500/20';
    default:
      return 'bg-muted';
  }
};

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
      icon: <Clock className="h-4 w-4" />,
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

function NotificationItem({ 
  notification, 
  onMarkAsRead,
  onNavigate
}: { 
  notification: Notification;
  onMarkAsRead: (id: string) => void;
  onNavigate: (notification: Notification) => void;
}) {
  const handleClick = () => {
    if (!notification.is_read) {
      onMarkAsRead(notification.id);
    }
    onNavigate(notification);
  };

  return (
    <div
      className={`flex gap-3 p-3 border-b border-border/50 hover:bg-accent/50 transition-colors cursor-pointer ${
        !notification.is_read ? 'bg-accent/30' : ''
      }`}
      onClick={handleClick}
    >
      <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border ${getNotificationColor(notification.type)}`}>
        {getNotificationIcon(notification.type)}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm text-foreground truncate">
                {notification.title}
              </span>
              {!notification.is_read && (
                <div className="h-2 w-2 bg-destructive rounded-full flex-shrink-0 animate-pulse" />
              )}
            </div>
          </div>
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {formatDistanceToNow(new Date(notification.created_at), {
              addSuffix: true,
              locale: tr,
            })}
          </span>
        </div>

        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
          {notification.message}
        </p>
      </div>
      
      <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-3" />
    </div>
  );
}

function WorkflowAlertItem({ 
  alert, 
  userType,
  onNavigate 
}: { 
  alert: WorkflowAlert;
  userType: 'client' | 'lawyer';
  onNavigate: (alert: WorkflowAlert) => void;
}) {
  const statusInfo = getStatusInfo(alert.workflowStatus, userType);

  return (
    <div
      className={`flex gap-3 p-3 border-b border-border/50 hover:bg-accent/50 transition-colors cursor-pointer ${
        alert.isExpired 
          ? 'bg-red-500/10' 
          : alert.isUrgent 
            ? 'bg-orange-500/10'
            : alert.isMyTurn
              ? 'bg-blue-500/10'
              : ''
      }`}
      onClick={() => onNavigate(alert)}
    >
      <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border ${
        alert.isExpired 
          ? 'bg-red-500/20 border-red-500/30' 
          : alert.isUrgent 
            ? 'bg-orange-500/20 border-orange-500/30'
            : 'bg-muted border-border'
      }`}>
        <span className={statusInfo?.color || 'text-muted-foreground'}>
          {statusInfo?.icon || <Clock className="h-4 w-4" />}
        </span>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          {alert.isMyTurn && (
            <Badge className="bg-blue-600 text-white text-[10px] px-1.5 py-0 border-0">
              Sıra Sizde
            </Badge>
          )}
          {alert.isUrgent && !alert.isExpired && (
            <Badge className="bg-orange-600 text-white text-[10px] px-1.5 py-0 border-0">
              Acil
            </Badge>
          )}
          {alert.isExpired && (
            <Badge className="bg-red-600 text-white text-[10px] px-1.5 py-0 border-0">
              Süre Doldu
            </Badge>
          )}
        </div>

        <p className="text-sm font-medium text-foreground leading-tight">
          {alert.action}
        </p>

        <div className="flex items-center justify-between gap-2 mt-1 text-xs">
          <span className="text-muted-foreground truncate">
            {userType === 'client' ? 'Av.' : ''} {alert.otherPartyName}
          </span>
          <span className={`flex items-center gap-1 shrink-0 ${
            alert.isExpired ? 'text-red-500' : alert.isUrgent ? 'text-orange-500' : 'text-muted-foreground'
          }`}>
            <Clock className="h-3 w-3" />
            {alert.remainingText}
          </span>
        </div>
      </div>

      <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-3" />
    </div>
  );
}

export function NotificationsMenu() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [workflowAlerts, setWorkflowAlerts] = useState<WorkflowAlert[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeTab, setActiveTab] = useState("all");
  const [isOpen, setIsOpen] = useState(false);

  const userType = user?.user_metadata?.user_type as 'client' | 'lawyer';
  const isLawyer = userType === 'lawyer';

  useEffect(() => {
    if (user) {
      fetchNotifications();
      fetchWorkflowAlerts();
      const cleanup = subscribeToNotifications();
      const interval = setInterval(fetchWorkflowAlerts, 60000);
      return () => {
        cleanup();
        clearInterval(interval);
      };
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(30);

      if (error) throw error;
      
      setNotifications(data || []);
      updateUnreadCount(data || [], workflowAlerts);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const fetchWorkflowAlerts = async () => {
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
        const remaining = deadline ? getRemainingTime(deadline) : { text: '', isUrgent: false, isExpired: false };

        return {
          id: `workflow-${apt.id}`,
          appointmentId: apt.id,
          workflowStatus: apt.workflow_status,
          deadline: deadline,
          action: statusInfo?.action || '',
          actionDescription: statusInfo?.description || '',
          isMyTurn: statusInfo?.isMyTurn || false,
          otherPartyName: userType === 'client' ? apt.lawyers?.name : apt.clients?.name,
          consultationType: apt.consultation_type,
          price: apt.price,
          isUrgent: remaining.isUrgent,
          isExpired: remaining.isExpired,
          remainingText: remaining.text,
        };
      }).filter((alert: WorkflowAlert) => alert.deadline);

      setWorkflowAlerts(mappedAlerts);
      updateUnreadCount(notifications, mappedAlerts);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const updateUnreadCount = (notifs: Notification[], alerts: WorkflowAlert[]) => {
    const unreadNotifs = notifs.filter(n => !n.is_read).length;
    const urgentAlerts = alerts.filter(a => a.isMyTurn || a.isUrgent).length;
    setUnreadCount(unreadNotifs + urgentAlerts);
  };

  const subscribeToNotifications = () => {
    const channel = supabase
      .channel('notifications-menu-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user?.id}`
        },
        (payload) => {
          const newNotification = payload.new as Notification;
          setNotifications(prev => [newNotification, ...prev].slice(0, 30));
          setUnreadCount(prev => prev + 1);
          
          toast(newNotification.title, {
            description: newNotification.message,
            icon: getNotificationIcon(newNotification.type),
            duration: 5000,
            action: {
              label: "Görüntüle",
              onClick: () => handleNotificationNavigate(newNotification),
            },
          });

          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(newNotification.title, {
              body: newNotification.message,
              icon: '/favicon.ico',
              tag: `notification-${newNotification.id}`,
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const markAsRead = async (notificationId: string) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId);

      if (error) throw error;

      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, is_read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', user?.id)
        .eq('is_read', false);

      if (error) throw error;

      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      updateUnreadCount(notifications.map(n => ({ ...n, is_read: true })), workflowAlerts);
      toast.success('Tüm bildirimler okundu olarak işaretlendi');
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const handleNotificationNavigate = (notification: Notification) => {
    setIsOpen(false);
    
    const dashboardPath = isLawyer ? '/avukat-dashboard' : '/musvekkil-dashboard';
    
    switch (notification.type) {
      case 'message':
      case 'new_message':
        if (notification.related_id) {
          navigate(`${dashboardPath}?tab=messages&appointment=${notification.related_id}`);
          window.dispatchEvent(new CustomEvent('switchTab', { detail: isLawyer ? 'clients' : 'messages' }));
        }
        break;
        
      case 'deadline':
        if (notification.related_type === 'appointment') {
          navigate(`${dashboardPath}?tab=appointments`);
          window.dispatchEvent(new CustomEvent('switchTab', { detail: 'appointments' }));
        }
        break;
        
      case 'case_deadline':
      case 'case_update':
      case 'case_assigned':
        if (isLawyer) {
          navigate(`${dashboardPath}?tab=all-files`);
          window.dispatchEvent(new CustomEvent('switchTab', { detail: 'all-files' }));
        } else {
          navigate(`${dashboardPath}?tab=case-listings`);
          window.dispatchEvent(new CustomEvent('switchTab', { detail: 'case-listings' }));
        }
        break;
        
      case 'application':
      case 'application_received':
        if (isLawyer) {
          navigate(`${dashboardPath}?tab=overview`);
          window.dispatchEvent(new CustomEvent('switchTab', { detail: 'overview' }));
        } else {
          navigate(`${dashboardPath}?tab=applications`);
          window.dispatchEvent(new CustomEvent('switchTab', { detail: 'applications' }));
        }
        break;
        
      case 'profile_incomplete':
        navigate(`${dashboardPath}?tab=profile`);
        window.dispatchEvent(new CustomEvent('switchTab', { detail: 'profile' }));
        break;
        
      case 'payment':
        if (isLawyer) {
          navigate(`${dashboardPath}?tab=appointments`);
          window.dispatchEvent(new CustomEvent('switchTab', { detail: 'appointments' }));
        } else {
          navigate(`${dashboardPath}?tab=payments`);
          window.dispatchEvent(new CustomEvent('switchTab', { detail: 'payments' }));
        }
        break;
        
      default:
        navigate(dashboardPath);
        window.dispatchEvent(new CustomEvent('switchTab', { detail: 'overview' }));
    }
  };

  const handleWorkflowNavigate = (alert: WorkflowAlert) => {
    setIsOpen(false);
    
    const dashboardPath = isLawyer ? '/avukat-dashboard' : '/musvekkil-dashboard';
    
    if (alert.workflowStatus === 'awaiting_remaining_payment') {
      navigate(`${dashboardPath}?tab=appointments`);
      window.dispatchEvent(new CustomEvent('switchTab', { detail: 'randevular' }));
    } else if (['awaiting_documents', 'awaiting_document_correction'].includes(alert.workflowStatus)) {
      navigate(`${dashboardPath}?tab=messages`);
      window.dispatchEvent(new CustomEvent('switchTab', { detail: 'mesajlar' }));
    } else {
      navigate(`${dashboardPath}?tab=appointments`);
      window.dispatchEvent(new CustomEvent('switchTab', { detail: 'randevular' }));
    }
  };

  const getFilteredItems = () => {
    switch (activeTab) {
      case "workflow":
        return { notifications: [], alerts: workflowAlerts };
      case "messages":
        return { 
          notifications: notifications.filter(n => n.type === 'message' || n.type === 'new_message'),
          alerts: []
        };
      case "deadlines":
        return { 
          notifications: notifications.filter(n => n.type === 'deadline' || n.type === 'case_deadline'),
          alerts: workflowAlerts
        };
      default:
        return { notifications, alerts: workflowAlerts };
    }
  };

  const { notifications: filteredNotifications, alerts: filteredAlerts } = getFilteredItems();
  const totalItems = filteredNotifications.length + filteredAlerts.length;

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <NotificationButton count={unreadCount} size="sm" />
      </PopoverTrigger>
      <PopoverContent className="w-[calc(100vw-32px)] max-w-[420px] p-0 mx-4" align="end" sideOffset={8}>
        <Card className="border-0 shadow-none">
          <CardHeader className="pb-2 pt-3 px-3 md:pb-3 md:pt-4 md:px-4 border-b">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base md:text-lg">Bildirimleriniz</h3>
              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={markAllAsRead}
                    className="h-7 md:h-8 text-[10px] md:text-xs px-2"
                  >
                    <Check className="h-3 w-3 mr-1" />
                    <span className="hidden xs:inline">Tümünü Oku</span>
                    <span className="xs:hidden">Oku</span>
                  </Button>
                )}
              </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-2 md:mt-3">
              <TabsList className="w-full grid grid-cols-4 h-8 md:h-9">
                <TabsTrigger value="all" className="text-[10px] md:text-xs px-1 md:px-2">
                  Tümü
                  <Badge variant="secondary" className="ml-0.5 md:ml-1 h-4 md:h-5 px-1 md:px-1.5 text-[9px] md:text-[10px]">
                    {notifications.length + workflowAlerts.length}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="workflow" className="text-[10px] md:text-xs px-1 md:px-2">
                  <span className="hidden sm:inline">İşlemler</span>
                  <span className="sm:hidden">İşlem</span>
                  {workflowAlerts.length > 0 && (
                    <Badge variant="secondary" className="ml-0.5 md:ml-1 h-4 md:h-5 px-1 md:px-1.5 text-[9px] md:text-[10px]">
                      {workflowAlerts.length}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="messages" className="text-[10px] md:text-xs px-1 md:px-2">
                  <span className="hidden sm:inline">Mesajlar</span>
                  <span className="sm:hidden">Mesaj</span>
                </TabsTrigger>
                <TabsTrigger value="deadlines" className="text-[10px] md:text-xs px-1 md:px-2">
                  <span className="hidden sm:inline">Tarihler</span>
                  <span className="sm:hidden">Tarih</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>

          <CardContent className="p-0">
            <ScrollArea className="h-[300px] md:h-[350px]">
              {totalItems > 0 ? (
                <>
                  {/* Workflow Alerts First */}
                  {filteredAlerts.map((alert) => (
                    <WorkflowAlertItem
                      key={alert.id}
                      alert={alert}
                      userType={userType}
                      onNavigate={handleWorkflowNavigate}
                    />
                  ))}
                  {/* Regular Notifications */}
                  {filteredNotifications.map((notification) => (
                    <NotificationItem
                      key={notification.id}
                      notification={notification}
                      onMarkAsRead={markAsRead}
                      onNavigate={handleNotificationNavigate}
                    />
                  ))}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Bell className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Henüz bildirim yok
                  </p>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </PopoverContent>
    </Popover>
  );
}

export default NotificationsMenu;
