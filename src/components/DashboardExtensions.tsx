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
import { CaseAnalytics } from "./CaseAnalytics";
import { CaseTimeline } from "./CaseTimeline";
import { CaseReportExport } from "./CaseReportExport";
import { CalendarView } from "./CalendarView";
import { CaseDocumentManager } from "./CaseDocumentManager";
import { useTestMode, MOCK_CASE_TRACKER } from "@/contexts/TestModeContext";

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
  const { toast } = useToast();
  const { isTestMode } = useTestMode();
  const [cases, setCases] = useState<CaseTracker[]>([]);
  const [loading, setLoading] = useState(true);
  const [clientId, setClientId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (isTestMode) { setLoading(false); return; }
    if (user) {
      fetchClientId();
    }
  }, [user, isTestMode]);

  useEffect(() => {
    if (isTestMode) return;
    if (clientId) {
      fetchCases();
    } else if (user) {
      setLoading(false);
    }
  }, [clientId, user, isTestMode]);

  const fetchClientId = async () => {
    try {
      const { data, error } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', user?.id)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setClientId(data.id);
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.error('Error fetching client ID:', error);
      setLoading(false);
    }
  };

  const fetchCases = async () => {
    try {
      const { data, error } = await supabase
        .from('case_listings')
        .select(`
          *,
          clients!case_listings_client_id_fkey (name),
          lawyers!case_listings_lawyer_id_fkey (name)
        `)
        .eq('client_id', clientId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedCases: CaseTracker[] = (data || []).map((item: any) => ({
        id: item.id,
        title: item.title,
        client_name: item.clients?.name || 'Müvekkil',
        lawyer_name: item.lawyers?.name || 'Avukat atanmadı',
        status: item.lawyer_id ? 'in_progress' : 'assigned',
        budget: Number(item.budget),
        specialization: item.specialization,
        created_at: item.created_at,
        updated_at: item.updated_at,
        progress_notes: []
      }));

      setCases(formattedCases);
    } catch (error) {
      console.error('Error fetching cases:', error);
      if (!isTestMode) {
        toast({
          title: "Hata",
          description: "Davalar yüklenirken bir hata oluştu.",
          variant: "destructive"
        });
      }
    } finally {
      setLoading(false);
    }
  };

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

  const displayCases = isTestMode ? MOCK_CASE_TRACKER : cases;
  
  const filteredCases = displayCases.filter(caseItem => {
    const matchesStatus = filterStatus === 'all' || caseItem.status === filterStatus;
    const matchesSearch = caseItem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         caseItem.specialization.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Analytics Section */}
      <CaseAnalytics />

      {/* Calendar View */}
      <CalendarView />

      {/* Timeline Section */}
      <CaseTimeline showAll={true} />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5" />
          <h3 className="text-lg font-semibold">Dava Takip</h3>
          {isTestMode && <span className="text-xs font-normal text-amber-500">(Demo)</span>}
          <Badge variant="secondary">{displayCases.length} dava</Badge>
        </div>
        <Button onClick={fetchCases} variant="outline" size="sm">
          <Clock className="w-4 h-4 mr-2" />
          Yenile
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Dava ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 border rounded-md bg-background"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border rounded-md bg-background"
            >
              <option value="all">Tüm Durumlar</option>
              <option value="assigned">Atandı</option>
              <option value="in_progress">Devam Ediyor</option>
              <option value="completed">Tamamlandı</option>
              <option value="cancelled">İptal Edildi</option>
            </select>
          </div>
        </CardContent>
      </Card>
      
      {filteredCases.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center">
            <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              {searchQuery || filterStatus !== 'all' ? 'Arama kriterlerine uygun dava bulunamadı' : 'Henüz dava yok'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredCases.map((caseItem) => (
            <Card key={caseItem.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-lg mb-2">
                      {caseItem.title}
                      {isTestMode && <span className="text-xs font-normal text-amber-500 ml-2">(Demo)</span>}
                    </CardTitle>
                    <CardDescription className="flex flex-wrap gap-3">
                      <span className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        Avukat: {caseItem.lawyer_name}
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        {caseItem.budget.toLocaleString('tr-TR')} TL
                      </span>
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{caseItem.specialization}</Badge>
                    <div className={`px-3 py-1 rounded-full text-xs text-white ${getStatusColor(caseItem.status)}`}>
                      {getStatusText(caseItem.status)}
                    </div>
                    <CaseReportExport 
                      caseId={caseItem.id}
                      caseTitle={caseItem.title}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <CaseDocumentManager caseId={caseItem.id} />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground mb-1">Oluşturulma Tarihi</p>
                      <p className="font-medium">
                        {formatDistanceToNow(new Date(caseItem.created_at), { 
                          addSuffix: true, 
                          locale: tr 
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Son Güncelleme</p>
                      <p className="font-medium">
                        {formatDistanceToNow(new Date(caseItem.updated_at), { 
                          addSuffix: true, 
                          locale: tr 
                        })}
                      </p>
                    </div>
                  </div>

                  {caseItem.progress_notes.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-2 flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        İlerleme Notları
                      </h4>
                      <div className="space-y-2 bg-muted/50 p-3 rounded-md">
                        {caseItem.progress_notes.map((note, index) => (
                          <div key={index} className="flex items-start gap-2 text-sm">
                            <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                            <span>{note}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <FileText className="w-4 h-4 mr-2" />
                      Detayları Gör
                    </Button>
                    {caseItem.lawyer_name !== 'Avukat atanmadı' && (
                      <Button variant="outline" size="sm" className="flex-1">
                        <User className="w-4 h-4 mr-2" />
                        Avukatla İletişim
                      </Button>
                    )}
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