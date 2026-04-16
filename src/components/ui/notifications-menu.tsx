import React, { useState, useEffect, useMemo } from "react";
import {
  Bell,
  Check,
  MessageSquare,
  Calendar,
  FileText,
  AlertTriangle,
  CreditCard,
  User,
  Clock,
  ChevronRight,
  Search,
  Inbox,
  Sparkles,
  Filter,
  CheckCheck,
  Zap,
  Briefcase,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { formatDistanceToNow, differenceInHours, differenceInDays } from "date-fns";
import { tr } from "date-fns/locale";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { NotificationButton } from "@/components/ui/notification-button";
import { cn } from "@/lib/utils";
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
  grand_total: number;
  isUrgent: boolean;
  isExpired: boolean;
  remainingText: string;
}

// === Category Configuration ===
type CategoryKey = "message" | "appointment" | "case" | "payment" | "deadline" | "system";

const CATEGORY_CONFIG: Record<
  CategoryKey,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
    soft: string;
    text: string;
    ring: string;
  }
> = {
  message: {
    label: "Mesaj",
    icon: MessageSquare,
    accent: "bg-sky-500",
    soft: "bg-sky-500/10 border-sky-500/30",
    text: "text-sky-400",
    ring: "ring-sky-500/40",
  },
  appointment: {
    label: "Randevu",
    icon: Calendar,
    accent: "bg-violet-500",
    soft: "bg-violet-500/10 border-violet-500/30",
    text: "text-violet-400",
    ring: "ring-violet-500/40",
  },
  case: {
    label: "Dava",
    icon: Briefcase,
    accent: "bg-emerald-500",
    soft: "bg-emerald-500/10 border-emerald-500/30",
    text: "text-emerald-400",
    ring: "ring-emerald-500/40",
  },
  payment: {
    label: "Ödeme",
    icon: CreditCard,
    accent: "bg-amber-500",
    soft: "bg-amber-500/10 border-amber-500/30",
    text: "text-amber-400",
    ring: "ring-amber-500/40",
  },
  deadline: {
    label: "Süre",
    icon: Clock,
    accent: "bg-rose-500",
    soft: "bg-rose-500/10 border-rose-500/30",
    text: "text-rose-400",
    ring: "ring-rose-500/40",
  },
  system: {
    label: "Sistem",
    icon: Sparkles,
    accent: "bg-foreground/60",
    soft: "bg-foreground/5 border-foreground/20",
    text: "text-foreground/70",
    ring: "ring-foreground/20",
  },
};

// Map notification types -> category
const getCategory = (type: string): CategoryKey => {
  switch (type) {
    case "message":
    case "new_message":
      return "message";
    case "deadline":
    case "case_deadline":
      return "deadline";
    case "workflow":
    case "appointment":
    case "appointment_confirmed":
    case "appointment_cancelled":
      return "appointment";
    case "case_update":
    case "case_assigned":
    case "application":
    case "application_received":
      return "case";
    case "payment":
      return "payment";
    default:
      return "system";
  }
};

const getStatusInfo = (status: string, userType: 'client' | 'lawyer') => {
  const statusMap: Record<string, {
    clientAction: string;
    lawyerAction: string;
    icon: React.ReactNode;
  }> = {
    'awaiting_lawyer_response': {
      clientAction: 'Avukat yanıtı bekleniyor',
      lawyerAction: 'Randevuyu onaylayın veya reddedin',
      icon: <User className="h-4 w-4" />,
    },
    'awaiting_remaining_payment': {
      clientAction: 'Kalan ödemeyi yapın',
      lawyerAction: 'Müvekkil ödemesi bekleniyor',
      icon: <CreditCard className="h-4 w-4" />,
    },
    'awaiting_documents': {
      clientAction: 'Avukat belge yüklemesi bekleniyor',
      lawyerAction: 'Zorunlu belgeleri yükleyin',
      icon: <FileText className="h-4 w-4" />,
    },
    'awaiting_admin_approval': {
      clientAction: 'Admin onayı bekleniyor',
      lawyerAction: 'Admin onayı bekleniyor',
      icon: <Clock className="h-4 w-4" />,
    },
    'awaiting_document_correction': {
      clientAction: 'Avukat belge düzeltmesi bekleniyor',
      lawyerAction: 'Belgeleri düzeltin ve tekrar yükleyin',
      icon: <AlertTriangle className="h-4 w-4" />,
    },
  };

  const info = statusMap[status];
  if (!info) return null;

  return {
    action: userType === 'client' ? info.clientAction : info.lawyerAction,
    icon: info.icon,
    isMyTurn: userType === 'client'
      ? status === 'awaiting_remaining_payment'
      : ['awaiting_lawyer_response', 'awaiting_documents', 'awaiting_document_correction'].includes(status)
  };
};

const getDeadlineField = (status: string): string | null => {
  const map: Record<string, string> = {
    'awaiting_lawyer_response': 'lawyer_response_deadline',
    'awaiting_remaining_payment': 'remaining_payment_deadline',
    'awaiting_documents': 'document_upload_deadline',
    'awaiting_admin_approval': 'admin_approval_deadline',
    'awaiting_document_correction': 'document_correction_deadline',
  };
  return map[status] || null;
};

const getRemainingTime = (deadline: string) => {
  const deadlineDate = new Date(deadline);
  const now = new Date();
  const hoursLeft = differenceInHours(deadlineDate, now);
  const daysLeft = differenceInDays(deadlineDate, now);

  if (hoursLeft <= 0) return { text: 'Süre doldu!', isUrgent: true, isExpired: true };
  if (hoursLeft < 24) return { text: `${hoursLeft} saat kaldı`, isUrgent: true, isExpired: false };
  return { text: `${daysLeft} gün kaldı`, isUrgent: daysLeft <= 1, isExpired: false };
};

// === Notification item ===
function NotificationItem({
  notification,
  index,
  onMarkAsRead,
  onNavigate,
}: {
  notification: Notification;
  index: number;
  onMarkAsRead: (id: string) => void;
  onNavigate: (notification: Notification) => void;
}) {
  const category = getCategory(notification.type);
  const cfg = CATEGORY_CONFIG[category];
  const Icon = cfg.icon;

  const handleClick = () => {
    if (!notification.is_read) onMarkAsRead(notification.id);
    onNavigate(notification);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.2), ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ x: 2 }}
      whileTap={{ scale: 0.98 }}
      onClick={handleClick}
      className={cn(
        "group relative flex gap-2.5 sm:gap-3 p-2.5 sm:p-3.5 border-b border-border/40 cursor-pointer transition-colors",
        "hover:bg-foreground/[0.04] active:bg-foreground/[0.06]",
        !notification.is_read && "bg-foreground/[0.025]"
      )}
    >
      {/* Unread accent bar */}
      {!notification.is_read && (
        <motion.div
          layoutId={`unread-${notification.id}`}
          className={cn("absolute left-0 top-2 bottom-2 w-0.5 rounded-r-full", cfg.accent)}
        />
      )}

      {/* Icon */}
      <div
        className={cn(
          "flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center border transition-all duration-300",
          cfg.soft,
          "group-hover:scale-110 group-hover:rotate-3"
        )}
      >
        <Icon className={cn("h-3.5 w-3.5 sm:h-[18px] sm:w-[18px]", cfg.text)} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge
              variant="outline"
              className={cn(
                "h-4 sm:h-[18px] px-1.5 text-[9px] sm:text-[10px] font-medium border-0 uppercase tracking-wide",
                cfg.soft,
                cfg.text
              )}
            >
              {cfg.label}
            </Badge>
            {!notification.is_read && (
              <span className="flex h-1.5 w-1.5 relative">
                <span className={cn("animate-ping absolute inline-flex h-full w-full rounded-full opacity-75", cfg.accent)} />
                <span className={cn("relative inline-flex rounded-full h-1.5 w-1.5", cfg.accent)} />
              </span>
            )}
          </div>
          <span className="text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap shrink-0">
            {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true, locale: tr })}
          </span>
        </div>

        <p className={cn(
          "text-xs sm:text-sm font-medium leading-snug truncate",
          notification.is_read ? "text-foreground/80" : "text-foreground"
        )}>
          {notification.title}
        </p>
        <p className="text-[11px] sm:text-xs text-muted-foreground line-clamp-2 break-words mt-0.5 leading-relaxed">
          {notification.message}
        </p>
      </div>

      <ChevronRight className="h-4 w-4 text-muted-foreground/50 flex-shrink-0 self-center transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
    </motion.div>
  );
}

// === Workflow alert item ===
function WorkflowAlertItem({
  alert,
  index,
  userType,
  onNavigate,
}: {
  alert: WorkflowAlert;
  index: number;
  userType: 'client' | 'lawyer';
  onNavigate: (alert: WorkflowAlert) => void;
}) {
  const statusInfo = getStatusInfo(alert.workflowStatus, userType);
  const cfg = alert.isExpired
    ? CATEGORY_CONFIG.deadline
    : alert.isUrgent
      ? CATEGORY_CONFIG.payment
      : CATEGORY_CONFIG.appointment;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.2), ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ x: 2 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onNavigate(alert)}
      className={cn(
        "group relative flex gap-3 p-3 sm:p-3.5 border-b border-border/40 cursor-pointer transition-colors",
        "hover:bg-foreground/[0.04] active:bg-foreground/[0.06]",
        alert.isExpired && "bg-rose-500/[0.06]",
        !alert.isExpired && alert.isUrgent && "bg-amber-500/[0.05]",
        !alert.isExpired && !alert.isUrgent && alert.isMyTurn && "bg-sky-500/[0.04]"
      )}
    >
      <motion.div
        animate={alert.isExpired ? { rotate: [0, -3, 3, 0] } : {}}
        transition={{ duration: 0.5, repeat: alert.isExpired ? Infinity : 0, repeatDelay: 2 }}
        className={cn(
          "flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center border transition-all duration-300",
          cfg.soft,
          "group-hover:scale-110"
        )}
      >
        <span className={cfg.text}>{statusInfo?.icon || <Clock className="h-4 w-4" />}</span>
      </motion.div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap mb-1">
          <Badge
            variant="outline"
            className={cn("h-4 sm:h-[18px] px-1.5 text-[9px] sm:text-[10px] font-medium border-0 uppercase tracking-wide", cfg.soft, cfg.text)}
          >
            İşlem
          </Badge>
          {alert.isMyTurn && (
            <Badge className="h-4 sm:h-[18px] bg-sky-500 hover:bg-sky-500 text-white text-[9px] sm:text-[10px] px-1.5 border-0">
              <Zap className="h-2.5 w-2.5 mr-0.5" /> Sıra Sizde
            </Badge>
          )}
          {alert.isUrgent && !alert.isExpired && (
            <Badge className="h-4 sm:h-[18px] bg-amber-500 hover:bg-amber-500 text-white text-[9px] sm:text-[10px] px-1.5 border-0">
              Acil
            </Badge>
          )}
          {alert.isExpired && (
            <Badge className="h-4 sm:h-[18px] bg-rose-500 hover:bg-rose-500 text-white text-[9px] sm:text-[10px] px-1.5 border-0 animate-pulse">
              Süre Doldu
            </Badge>
          )}
        </div>

        <p className="text-xs sm:text-sm font-medium text-foreground leading-snug">{alert.action}</p>

        <div className="flex items-center justify-between gap-2 mt-1 text-[11px] sm:text-xs">
          <span className="text-muted-foreground truncate">
            {userType === 'client' ? 'Av.' : ''} {alert.otherPartyName}
          </span>
          <span className={cn(
            "flex items-center gap-1 shrink-0 font-medium",
            alert.isExpired ? "text-rose-400" : alert.isUrgent ? "text-amber-400" : "text-muted-foreground"
          )}>
            <Clock className="h-3 w-3" />
            {alert.remainingText}
          </span>
        </div>
      </div>

      <ChevronRight className="h-4 w-4 text-muted-foreground/50 flex-shrink-0 self-center transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
    </motion.div>
  );
}

// === Filter chip ===
function FilterChip({
  active,
  onClick,
  icon: Icon,
  label,
  count,
  accent,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  count?: number;
  accent?: string;
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={cn(
        "relative inline-flex items-center gap-1.5 h-7 sm:h-8 px-2.5 sm:px-3 rounded-full text-[11px] sm:text-xs font-medium transition-all duration-300 whitespace-nowrap shrink-0 border",
        active
          ? "bg-foreground text-background border-foreground shadow-md"
          : "bg-foreground/5 text-foreground/70 border-foreground/10 hover:bg-foreground/10 hover:text-foreground hover:border-foreground/20"
      )}
    >
      <Icon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
      <span>{label}</span>
      {typeof count === "number" && count > 0 && (
        <span className={cn(
          "ml-0.5 inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full text-[9px] font-bold",
          active ? "bg-background/20 text-background" : accent ? `${accent} text-white` : "bg-foreground/10 text-foreground"
        )}>
          {count > 99 ? '99+' : count}
        </span>
      )}
    </motion.button>
  );
}

// === Main component ===
export function NotificationsMenu() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [workflowAlerts, setWorkflowAlerts] = useState<WorkflowAlert[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeFilter, setActiveFilter] = useState<"all" | "unread" | CategoryKey | "workflow">("all");
  const [searchQuery, setSearchQuery] = useState("");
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
        .limit(50);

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
          id, workflow_status, lawyer_response_deadline, remaining_payment_deadline,
          document_upload_deadline, admin_approval_deadline, document_correction_deadline,
          consultation_type, lawyer_net_amount, grand_total, client_id, lawyer_id,
          clients!inner(name, user_id), lawyers!inner(name, user_id)
        `)
        .in('workflow_status', [
          'awaiting_lawyer_response', 'awaiting_remaining_payment', 'awaiting_documents',
          'awaiting_admin_approval', 'awaiting_document_correction'
        ]);

      if (userType === 'client') query = query.eq('clients.user_id', user?.id);
      else query = query.eq('lawyers.user_id', user?.id);

      const { data, error } = await query;
      if (error) { console.error(error); return; }

      const mapped: WorkflowAlert[] = (data || []).map((apt: any) => {
        const statusInfo = getStatusInfo(apt.workflow_status, userType);
        const deadlineField = getDeadlineField(apt.workflow_status);
        const deadline = deadlineField ? apt[deadlineField] : null;
        const remaining = deadline ? getRemainingTime(deadline) : { text: '', isUrgent: false, isExpired: false };

        return {
          id: `workflow-${apt.id}`,
          appointmentId: apt.id,
          workflowStatus: apt.workflow_status,
          deadline,
          action: statusInfo?.action || '',
          actionDescription: '',
          isMyTurn: statusInfo?.isMyTurn || false,
          otherPartyName: userType === 'client' ? apt.lawyers?.name : apt.clients?.name,
          consultationType: apt.consultation_type,
          grand_total: apt.grand_total ?? apt.lawyer_net_amount ?? 0,
          isUrgent: remaining.isUrgent,
          isExpired: remaining.isExpired,
          remainingText: remaining.text,
        };
      }).filter((a: WorkflowAlert) => a.deadline);

      setWorkflowAlerts(mapped);
      updateUnreadCount(notifications, mapped);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const updateUnreadCount = (notifs: Notification[], alerts: WorkflowAlert[]) => {
    const unread = notifs.filter(n => !n.is_read).length;
    const urgent = alerts.filter(a => a.isMyTurn || a.isUrgent).length;
    setUnreadCount(unread + urgent);
  };

  const subscribeToNotifications = () => {
    const channel = supabase
      .channel('notifications-menu-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user?.id}` },
        (payload) => {
          const n = payload.new as Notification;
          setNotifications(prev => [n, ...prev].slice(0, 50));
          setUnreadCount(prev => prev + 1);
          const cfg = CATEGORY_CONFIG[getCategory(n.type)];
          const Icon = cfg.icon;
          toast(n.title, {
            description: n.message,
            icon: <Icon className={cn("h-4 w-4", cfg.text)} />,
            duration: 5000,
            action: { label: "Görüntüle", onClick: () => handleNotificationNavigate(n) },
          });
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(n.title, { body: n.message, icon: '/favicon.ico', tag: `notification-${n.id}` });
          }
        }
      ).subscribe();
    return () => { supabase.removeChannel(channel); };
  };

  const markAsRead = async (id: string) => {
    try {
      const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id);
      if (error) throw error;
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) { console.error(error); }
  };

  const markAllAsRead = async () => {
    try {
      const { error } = await supabase.from('notifications').update({ is_read: true }).eq('user_id', user?.id).eq('is_read', false);
      if (error) throw error;
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
      toast.success('Tüm bildirimler okundu olarak işaretlendi', {
        icon: <CheckCheck className="h-4 w-4 text-emerald-500" />,
      });
    } catch (error) { console.error(error); }
  };

  const handleNotificationNavigate = (n: Notification) => {
    setIsOpen(false);
    const dashboardPath = isLawyer ? '/avukat-dashboard' : '/musvekkil-dashboard';
    const dispatch = (tab: string) => window.dispatchEvent(new CustomEvent('switchTab', { detail: tab }));

    switch (n.type) {
      case 'message':
      case 'new_message':
        if (n.related_id) {
          navigate(`${dashboardPath}?tab=messages&appointment=${n.related_id}`);
          dispatch(isLawyer ? 'clients' : 'messages');
        }
        break;
      case 'deadline':
        navigate(`${dashboardPath}?tab=appointments`); dispatch('appointments'); break;
      case 'case_deadline':
      case 'case_update':
      case 'case_assigned':
        if (isLawyer) { navigate(`${dashboardPath}?tab=all-files`); dispatch('all-files'); }
        else { navigate(`${dashboardPath}?tab=case-listings`); dispatch('case-listings'); }
        break;
      case 'application':
      case 'application_received':
        if (isLawyer) { navigate(`${dashboardPath}?tab=overview`); dispatch('overview'); }
        else { navigate(`${dashboardPath}?tab=applications`); dispatch('applications'); }
        break;
      case 'profile_incomplete':
        navigate(`${dashboardPath}?tab=profile`); dispatch('profile'); break;
      case 'payment':
        if (isLawyer) { navigate(`${dashboardPath}?tab=appointments`); dispatch('appointments'); }
        else { navigate(`${dashboardPath}?tab=payments`); dispatch('payments'); }
        break;
      default:
        navigate(dashboardPath); dispatch('overview');
    }
  };

  const handleWorkflowNavigate = (alert: WorkflowAlert) => {
    setIsOpen(false);
    const dashboardPath = isLawyer ? '/avukat-dashboard' : '/musvekkil-dashboard';
    const dispatch = (tab: string) => window.dispatchEvent(new CustomEvent('switchTab', { detail: tab }));

    if (alert.workflowStatus === 'awaiting_remaining_payment') {
      navigate(`${dashboardPath}?tab=appointments`); dispatch('randevular');
    } else if (['awaiting_documents', 'awaiting_document_correction'].includes(alert.workflowStatus)) {
      navigate(`${dashboardPath}?tab=messages`); dispatch('mesajlar');
    } else {
      navigate(`${dashboardPath}?tab=appointments`); dispatch('randevular');
    }
  };

  // === Filtering & counts ===
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: 0, unread: 0, workflow: workflowAlerts.length, message: 0, appointment: 0, case: 0, payment: 0, deadline: 0, system: 0 };
    notifications.forEach(n => {
      c.all++;
      if (!n.is_read) c.unread++;
      c[getCategory(n.type)]++;
    });
    c.all += workflowAlerts.length;
    return c;
  }, [notifications, workflowAlerts]);

  const { filteredNotifications, filteredAlerts } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let n = notifications;
    let a = workflowAlerts;

    if (activeFilter === "workflow") n = [];
    else if (activeFilter === "unread") { n = n.filter(x => !x.is_read); }
    else if (activeFilter !== "all") {
      n = n.filter(x => getCategory(x.type) === activeFilter);
      a = activeFilter === "appointment" || activeFilter === "deadline" ? a : [];
    }

    if (q) {
      n = n.filter(x => x.title.toLowerCase().includes(q) || x.message.toLowerCase().includes(q));
      a = a.filter(x => x.action.toLowerCase().includes(q) || x.otherPartyName?.toLowerCase().includes(q));
    }

    return { filteredNotifications: n, filteredAlerts: a };
  }, [notifications, workflowAlerts, activeFilter, searchQuery]);

  const totalItems = filteredNotifications.length + filteredAlerts.length;

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <NotificationButton count={unreadCount} size="sm" />
      </PopoverTrigger>
      <PopoverContent
        className="w-[300px] sm:w-[400px] md:w-[440px] p-0 border-border/60 shadow-2xl bg-popover/95 backdrop-blur-xl"
        align="end"
        sideOffset={8}
        collisionPadding={8}
      >
        <motion.div
          initial={{ opacity: 0, y: -8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden rounded-md"
        >
          {/* === Header === */}
          <div className="px-2.5 sm:px-4 pt-2 sm:pt-3 pb-1.5 sm:pb-2 border-b border-border/50 bg-gradient-to-b from-foreground/[0.03] to-transparent">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <div className="relative">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-gradient-to-br from-foreground/15 to-foreground/5 border border-foreground/20 flex items-center justify-center">
                    <Bell className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-foreground" />
                  </div>
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-xs sm:text-sm leading-none">Bildirimler</h3>
                  <p className="text-[9px] sm:text-[10px] text-muted-foreground mt-0.5">
                    {unreadCount > 0 ? `${unreadCount} okunmamış` : 'Tümü okundu'}
                  </p>
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={markAllAsRead}
                disabled={unreadCount === 0}
                className="h-6 sm:h-7 px-1.5 sm:px-2 text-[10px] sm:text-xs gap-1 disabled:opacity-40"
              >
                <CheckCheck className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                <span className="hidden sm:inline">Tümünü Oku</span>
              </Button>
            </div>

            {/* Search */}
            <div className="relative mb-2">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 sm:h-3.5 sm:w-3.5 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ara..."
                className="h-7 sm:h-8 pl-7 sm:pl-8 text-[11px] sm:text-xs bg-foreground/5 border-foreground/10 focus-visible:ring-foreground/20"
              />
            </div>

            {/* Filter chips */}
            <ScrollArea className="w-full">
              <div className="flex items-center gap-1.5 pb-1">
                <FilterChip
                  active={activeFilter === "all"}
                  onClick={() => setActiveFilter("all")}
                  icon={Inbox}
                  label="Tümü"
                  count={counts.all}
                />
                <FilterChip
                  active={activeFilter === "unread"}
                  onClick={() => setActiveFilter("unread")}
                  icon={Filter}
                  label="Okunmamış"
                  count={counts.unread}
                  accent="bg-rose-500"
                />
                <FilterChip
                  active={activeFilter === "workflow"}
                  onClick={() => setActiveFilter("workflow")}
                  icon={Zap}
                  label="İşlem"
                  count={counts.workflow}
                  accent="bg-amber-500"
                />
                {(["message", "appointment", "case", "payment", "deadline", "system"] as CategoryKey[])
                  .filter(k => counts[k] > 0)
                  .map(key => {
                    const c = CATEGORY_CONFIG[key];
                    return (
                      <FilterChip
                        key={key}
                        active={activeFilter === key}
                        onClick={() => setActiveFilter(key)}
                        icon={c.icon}
                        label={c.label}
                        count={counts[key]}
                        accent={c.accent}
                      />
                    );
                  })}
              </div>
            </ScrollArea>
          </div>

          {/* === List === */}
          <ScrollArea className="h-[55vh] max-h-[380px] sm:max-h-[480px]">
            <AnimatePresence mode="popLayout" initial={false}>
              {totalItems > 0 ? (
                <motion.div key="list" layout>
                  {filteredAlerts.map((alert, i) => (
                    <WorkflowAlertItem
                      key={alert.id}
                      alert={alert}
                      index={i}
                      userType={userType}
                      onNavigate={handleWorkflowNavigate}
                    />
                  ))}
                  {filteredNotifications.map((n, i) => (
                    <NotificationItem
                      key={n.id}
                      notification={n}
                      index={filteredAlerts.length + i}
                      onMarkAsRead={markAsRead}
                      onNavigate={handleNotificationNavigate}
                    />
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center justify-center py-16 px-6 text-center"
                >
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                    className="relative mb-4"
                  >
                    <div className="absolute inset-0 bg-foreground/10 rounded-full blur-xl" />
                    <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-foreground/15 to-foreground/5 border border-foreground/20 flex items-center justify-center">
                      <Inbox className="h-7 w-7 text-foreground/60" />
                    </div>
                  </motion.div>
                  <p className="text-sm font-medium text-foreground/80">
                    {searchQuery ? 'Sonuç bulunamadı' : 'Henüz bildirim yok'}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {searchQuery ? 'Başka anahtar kelime deneyin' : 'Yeni bildirimler burada görünecek'}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </ScrollArea>
        </motion.div>
      </PopoverContent>
    </Popover>
  );
}

export default NotificationsMenu;
