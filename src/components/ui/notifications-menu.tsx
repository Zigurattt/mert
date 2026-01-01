import React, { useState, useEffect } from "react";
import { Bell, Check, MessageSquare, Calendar, FileText, AlertTriangle, CreditCard, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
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

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'message':
    case 'new_message':
      return <MessageSquare className="h-4 w-4 text-blue-500" />;
    case 'deadline':
    case 'case_deadline':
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
    </div>
  );
}

export function NotificationsMenu() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeTab, setActiveTab] = useState("all");
  const [isOpen, setIsOpen] = useState(false);

  const userType = user?.user_metadata?.user_type;
  const isLawyer = userType === 'lawyer';

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const cleanup = subscribeToNotifications();
      return cleanup;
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
      setUnreadCount(data?.filter(n => !n.is_read).length || 0);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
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
          
          // Pop-up notification with icon
          toast(newNotification.title, {
            description: newNotification.message,
            icon: getNotificationIcon(newNotification.type),
            duration: 5000,
            action: {
              label: "Görüntüle",
              onClick: () => handleNotificationNavigate(newNotification),
            },
          });

          // Browser notification if permitted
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
      setUnreadCount(0);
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
        // Navigate to messages tab with appointment
        if (notification.related_id) {
          navigate(`${dashboardPath}?tab=messages&appointment=${notification.related_id}`);
          window.dispatchEvent(new CustomEvent('switchTab', { detail: isLawyer ? 'clients' : 'messages' }));
        }
        break;
        
      case 'deadline':
        // Navigate to appointments/calendar
        if (notification.related_type === 'appointment') {
          navigate(`${dashboardPath}?tab=appointments`);
          window.dispatchEvent(new CustomEvent('switchTab', { detail: 'appointments' }));
        }
        break;
        
      case 'case_deadline':
      case 'case_update':
      case 'case_assigned':
        // Navigate to case listings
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
        // Navigate to applications
        if (isLawyer) {
          navigate(`${dashboardPath}?tab=overview`);
          window.dispatchEvent(new CustomEvent('switchTab', { detail: 'overview' }));
        } else {
          navigate(`${dashboardPath}?tab=applications`);
          window.dispatchEvent(new CustomEvent('switchTab', { detail: 'applications' }));
        }
        break;
        
      case 'profile_incomplete':
        // Navigate to profile settings
        navigate(`${dashboardPath}?tab=profile`);
        window.dispatchEvent(new CustomEvent('switchTab', { detail: 'profile' }));
        break;
        
      case 'payment':
        // Navigate to payments
        if (isLawyer) {
          navigate(`${dashboardPath}?tab=appointments`);
          window.dispatchEvent(new CustomEvent('switchTab', { detail: 'appointments' }));
        } else {
          navigate(`${dashboardPath}?tab=payments`);
          window.dispatchEvent(new CustomEvent('switchTab', { detail: 'payments' }));
        }
        break;
        
      default:
        // Default to dashboard overview
        navigate(dashboardPath);
        window.dispatchEvent(new CustomEvent('switchTab', { detail: 'overview' }));
    }
  };

  const getFilteredNotifications = () => {
    switch (activeTab) {
      case "messages":
        return notifications.filter(n => n.type === 'message' || n.type === 'new_message');
      case "deadlines":
        return notifications.filter(n => n.type === 'deadline' || n.type === 'case_deadline');
      case "applications":
        return notifications.filter(n => n.type === 'application' || n.type === 'application_received' || n.type === 'case_update' || n.type === 'case_assigned');
      default:
        return notifications;
    }
  };

  const filteredNotifications = getFilteredNotifications();
  const messageCount = notifications.filter(n => n.type === 'message' || n.type === 'new_message').length;
  const deadlineCount = notifications.filter(n => n.type === 'deadline' || n.type === 'case_deadline').length;

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 h-5 w-5 bg-destructive text-destructive-foreground text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96 p-0" align="end">
        <Card className="border-0 shadow-none">
          <CardHeader className="pb-3 pt-4 px-4 border-b">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-lg">Bildirimleriniz</h3>
              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={markAllAsRead}
                    className="h-8 text-xs"
                  >
                    <Check className="h-3 w-3 mr-1" />
                    Tümünü Oku
                  </Button>
                )}
              </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-3">
              <TabsList className="w-full grid grid-cols-4 h-9">
                <TabsTrigger value="all" className="text-xs px-2">
                  Tümü
                  <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-[10px]">
                    {notifications.length}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="messages" className="text-xs px-2">
                  Mesajlar
                  {messageCount > 0 && (
                    <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-[10px]">
                      {messageCount}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="deadlines" className="text-xs px-2">
                  Tarihler
                  {deadlineCount > 0 && (
                    <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-[10px]">
                      {deadlineCount}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="applications" className="text-xs px-2">
                  Talepler
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>

          <CardContent className="p-0">
            <ScrollArea className="h-[350px]">
              {filteredNotifications.length > 0 ? (
                filteredNotifications.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onMarkAsRead={markAsRead}
                    onNavigate={handleNotificationNavigate}
                  />
                ))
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
