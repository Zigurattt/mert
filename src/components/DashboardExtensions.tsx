import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Bell, Check, X, Clock, DollarSign, User, FileText, Star } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";

interface Notification {
  id: string;
  type: 'case_accepted' | 'case_rejected' | 'new_appointment';
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  case_listing_id?: string;
  appointment_id?: string;
}

interface CaseTracker {
  id: string;
  title: string;
  client_name: string;
  lawyer_name: string;
  status: 'assigned' | 'in_progress' | 'completed' | 'cancelled';
  budget: number;
  specialization: string;
  created_at: string;
  updated_at: string;
  progress_notes: string[];
}

const NotificationSystem = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock notifications for demo
  useEffect(() => {
    const mockNotifications: Notification[] = [
      {
        id: '1',
        type: 'case_accepted',
        title: 'Dava Başvurunuz Kabul Edildi',
        message: 'Ceza Hukuku davası için başvurunuz müvekkil tarafından kabul edildi.',
        read: false,
        created_at: new Date().toISOString(),
        case_listing_id: 'case-1'
      },
      {
        id: '2',
        type: 'new_appointment',
        title: 'Yeni Randevu',
        message: 'Yarın saat 14:00 için yeni randevunuz var.',
        read: true,
        created_at: new Date(Date.now() - 3600000).toISOString()
      }
    ];
    
    setNotifications(mockNotifications);
    setLoading(false);
  }, []);

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-2">
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Bell className="w-5 h-5" />
        <h3 className="text-lg font-semibold">Bildirimler</h3>
        <Badge variant="secondary">
          {notifications.filter(n => !n.read).length} okunmamış
        </Badge>
      </div>
      
      {notifications.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center">
            <Bell className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Henüz bildirim yok</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map((notification) => (
            <Card 
              key={notification.id} 
              className={`cursor-pointer transition-colors ${
                !notification.read ? 'bg-primary/5 border-primary/20' : ''
              }`}
              onClick={() => markAsRead(notification.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium">{notification.title}</h4>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-primary rounded-full"></div>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {notification.message}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(notification.created_at), { 
                        addSuffix: true, 
                        locale: tr 
                      })}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

const CaseTracker = () => {
  const { user } = useAuth();
  const [cases, setCases] = useState<CaseTracker[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock case data for demo
  useEffect(() => {
    const mockCases: CaseTracker[] = [
      {
        id: '1',
        title: 'Ceza Hukuku Davası',
        client_name: 'Ayşe Yılmaz',
        lawyer_name: 'Av. Mehmet Demir',
        status: 'in_progress',
        budget: 2500,
        specialization: 'Ceza Hukuku',
        created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
        updated_at: new Date().toISOString(),
        progress_notes: [
          'Dava kabul edildi',
          'İlk toplantı yapıldı',
          'Evraklar hazırlandı'
        ]
      },
      {
        id: '2',
        title: 'Aile Hukuku Davası',
        client_name: 'Fatma Kaya',
        lawyer_name: 'Av. Zeynep Özkan',
        status: 'assigned',
        budget: 1800,
        specialization: 'Aile Hukuku',
        created_at: new Date(Date.now() - 86400000).toISOString(),
        updated_at: new Date(Date.now() - 86400000).toISOString(),
        progress_notes: [
          'Dava kabul edildi'
        ]
      }
    ];
    
    setCases(mockCases);
    setLoading(false);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'assigned': return 'bg-blue-500';
      case 'in_progress': return 'bg-yellow-500';
      case 'completed': return 'bg-green-500';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'assigned': return 'Atandı';
      case 'in_progress': return 'Devam Ediyor';
      case 'completed': return 'Tamamlandı';
      case 'cancelled': return 'İptal Edildi';
      default: return 'Bilinmeyen';
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-muted rounded w-1/2 mb-4"></div>
              <div className="h-20 bg-muted rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <FileText className="w-5 h-5" />
        <h3 className="text-lg font-semibold">Dava Takip</h3>
      </div>
      
      {cases.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center">
            <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Henüz dava yok</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {cases.map((caseItem) => (
            <Card key={caseItem.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{caseItem.title}</CardTitle>
                    <CardDescription className="flex items-center gap-4 mt-1">
                      <span className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        Müvekkil: {caseItem.client_name}
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        {caseItem.budget.toLocaleString('tr-TR')} TL
                      </span>
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{caseItem.specialization}</Badge>
                    <div className={`px-2 py-1 rounded-full text-xs text-white ${getStatusColor(caseItem.status)}`}>
                      {getStatusText(caseItem.status)}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium mb-2">İlerleme Notları:</h4>
                    <div className="space-y-1">
                      {caseItem.progress_notes.map((note, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm">
                          <div className="w-2 h-2 bg-primary rounded-full"></div>
                          <span>{note}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>
                      Oluşturulma: {formatDistanceToNow(new Date(caseItem.created_at), { 
                        addSuffix: true, 
                        locale: tr 
                      })}
                    </span>
                    <span>
                      Son güncelleme: {formatDistanceToNow(new Date(caseItem.updated_at), { 
                        addSuffix: true, 
                        locale: tr 
                      })}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

const PaymentIntegration = () => {
  const { toast } = useToast();
  const [payments, setPayments] = useState([
    {
      id: '1',
      case_title: 'Ceza Hukuku Davası',
      amount: 2500,
      status: 'completed',
      date: new Date().toISOString(),
      client_name: 'Ayşe Yılmaz'
    },
    {
      id: '2',
      case_title: 'Aile Hukuku Davası',
      amount: 1800,
      status: 'pending',
      date: new Date(Date.now() - 86400000).toISOString(),
      client_name: 'Fatma Kaya'
    }
  ]);

  const handlePaymentAction = (paymentId: string, action: 'approve' | 'reject') => {
    setPayments(prev =>
      prev.map(payment =>
        payment.id === paymentId
          ? { ...payment, status: action === 'approve' ? 'completed' : 'cancelled' }
          : payment
      )
    );
    
    toast({
      title: action === 'approve' ? 'Ödeme Onaylandı' : 'Ödeme Reddedildi',
      description: `Ödeme ${action === 'approve' ? 'başarıyla onaylandı' : 'reddedildi'}.`
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <DollarSign className="w-5 h-5" />
        <h3 className="text-lg font-semibold">Ödemeler</h3>
      </div>
      
      <div className="grid gap-4">
        {payments.map((payment) => (
          <Card key={payment.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">{payment.case_title}</h4>
                  <p className="text-sm text-muted-foreground">
                    Müvekkil: {payment.client_name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(payment.date), { 
                      addSuffix: true, 
                      locale: tr 
                    })}
                  </p>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="font-semibold">{payment.amount.toLocaleString('tr-TR')} TL</p>
                    <Badge variant={
                      payment.status === 'completed' ? 'default' :
                      payment.status === 'pending' ? 'secondary' : 'destructive'
                    }>
                      {payment.status === 'completed' ? 'Tamamlandı' :
                       payment.status === 'pending' ? 'Bekliyor' : 'İptal'}
                    </Badge>
                  </div>
                  
                  {payment.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handlePaymentAction(payment.id, 'reject')}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handlePaymentAction(payment.id, 'approve')}
                      >
                        <Check className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export { NotificationSystem, CaseTracker, PaymentIntegration };