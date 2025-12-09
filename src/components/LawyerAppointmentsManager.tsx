import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  User, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Eye,
  Video
} from 'lucide-react';
import { format, isToday, isTomorrow, isYesterday, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import VideoMeetingLink from './VideoMeetingLink';
import { SecureMessaging } from './SecureMessaging';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';

interface Appointment {
  id: string;
  client_id: string;
  lawyer_id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  consultation_type: 'online' | 'office';
  price: number;
  notes?: string;
  meet_link?: string;
  created_at: string;
  clients?: {
    name: string;
    email: string;
    phone?: string;
  };
}

const APPOINTMENT_STATUSES = {
  pending: { label: 'Bekliyor', color: 'bg-yellow-500', icon: AlertCircle },
  confirmed: { label: 'Onaylandı', color: 'bg-blue-500', icon: CheckCircle },
  completed: { label: 'Tamamlandı', color: 'bg-green-500', icon: CheckCircle },
  cancelled: { label: 'İptal Edildi', color: 'bg-red-500', icon: XCircle },
};

const LawyerAppointmentsManager: React.FC = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [lawyerId, setLawyerId] = useState<string | null>(null);
  const [lawyerName, setLawyerName] = useState<string>('');
  const [filteredAppointments, setFilteredAppointments] = useState<Appointment[]>([]);
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState<Date | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchLawyerProfile();
    }
  }, [user]);

  useEffect(() => {
    if (lawyerId) {
      fetchAppointments();
    }
  }, [lawyerId]);

  useEffect(() => {
    filterAppointments();
  }, [appointments, searchTerm, dateFilter, statusFilter, activeTab]);

  const fetchLawyerProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('lawyers')
        .select('id, name')
        .eq('user_id', user?.id)
        .single();

      if (error) throw error;
      setLawyerId(data.id);
      setLawyerName(data.name);
    } catch (error) {
      console.error('Error fetching lawyer profile:', error);
    }
  };

  const fetchAppointments = async () => {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          *,
          clients (
            name,
            email,
            phone
          )
        `)
        .eq('lawyer_id', lawyerId)
        .order('appointment_date', { ascending: true })
        .order('start_time', { ascending: true });

      if (error) throw error;
      setAppointments((data as any) || []);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      toast({
        title: "Hata",
        description: "Randevular yüklenirken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  const filterAppointments = () => {
    let filtered = [...appointments];

    // Tab filter
    const today = new Date();
    switch (activeTab) {
      case 'today':
        filtered = filtered.filter(app => isToday(parseISO(app.appointment_date)));
        break;
      case 'pending':
        filtered = filtered.filter(app => app.status === 'pending');
        break;
      case 'upcoming':
        filtered = filtered.filter(app => {
          const appDate = parseISO(app.appointment_date);
          return appDate >= today && (app.status === 'confirmed' || app.status === 'pending');
        });
        break;
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(app =>
        app.clients?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.clients?.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Date filter
    if (dateFilter) {
      filtered = filtered.filter(app =>
        format(parseISO(app.appointment_date), 'yyyy-MM-dd') === format(dateFilter, 'yyyy-MM-dd')
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(app => app.status === statusFilter);
    }

    setFilteredAppointments(filtered);
  };

  const handleStatusChange = async (appointmentId: string, newStatus: Appointment['status']) => {
    try {
      const appointment = appointments.find(a => a.id === appointmentId);
      if (!appointment) return;

      const { error } = await supabase
        .from('appointments')
        .update({ status: newStatus })
        .eq('id', appointmentId);

      if (error) throw error;

      // Send email notifications when confirmed
      if (newStatus === 'confirmed' && appointment.clients) {
        try {
          // Get client's user_id and email
          const { data: clientData } = await supabase
            .from('clients')
            .select('user_id, email, name')
            .eq('id', appointment.client_id)
            .single();

          const appointmentDate = format(parseISO(appointment.appointment_date), 'dd MMMM yyyy', { locale: tr });
          const appointmentTime = `${appointment.start_time.slice(0, 5)} - ${appointment.end_time.slice(0, 5)}`;

          // Send email to client
          if (clientData?.email) {
            await supabase.functions.invoke('send-email-notification', {
              body: {
                to: clientData.email,
                subject: 'Randevunuz Onaylandı - AvukatımDan',
                template: 'appointment_confirmed',
                data: {
                  clientName: clientData.name,
                  lawyerName: lawyerName,
                  appointmentDate: appointmentDate,
                  appointmentTime: appointmentTime,
                  meetLink: appointment.meet_link,
                  consultationType: appointment.consultation_type
                }
              }
            });
          }

          // Send email to lawyer (self notification)
          const { data: lawyerData } = await supabase
            .from('lawyers')
            .select('user_id')
            .eq('id', appointment.lawyer_id)
            .single();

          if (lawyerData) {
            const { data: { user: lawyerUser } } = await supabase.auth.getUser();
            if (lawyerUser?.email) {
              await supabase.functions.invoke('send-email-notification', {
                body: {
                  to: lawyerUser.email,
                  subject: 'Randevu Onaylandı - AvukatımDan',
                  template: 'appointment_confirmed_lawyer',
                  data: {
                    lawyerName: lawyerName,
                    clientName: clientData?.name || 'Müvekkil',
                    appointmentDate: appointmentDate,
                    appointmentTime: appointmentTime,
                    meetLink: appointment.meet_link,
                    consultationType: appointment.consultation_type,
                    price: appointment.price
                  }
                }
              });
            }
          }
        } catch (emailError) {
          console.error('Email notification error:', emailError);
        }
      }

      setAppointments(prev =>
        prev.map(app =>
          app.id === appointmentId
            ? { ...app, status: newStatus }
            : app
        )
      );

      toast({
        title: "Randevu durumu güncellendi",
        description: `Randevu ${APPOINTMENT_STATUSES[newStatus].label.toLowerCase()} olarak işaretlendi.`,
      });
    } catch (error) {
      console.error('Error updating appointment:', error);
      toast({
        title: "Hata",
        description: "Randevu güncellenirken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString: string) => {
    const date = parseISO(dateString);
    if (isToday(date)) return 'Bugün';
    if (isTomorrow(date)) return 'Yarın';
    if (isYesterday(date)) return 'Dün';
    return format(date, 'dd MMM yyyy', { locale: tr });
  };

  const getAppointmentCounts = () => {
    const today = new Date();
    return {
      total: appointments.length,
      today: appointments.filter(app => isToday(parseISO(app.appointment_date))).length,
      pending: appointments.filter(app => app.status === 'pending').length,
      upcoming: appointments.filter(app => {
        const appDate = parseISO(app.appointment_date);
        return appDate >= today && (app.status === 'confirmed' || app.status === 'pending');
      }).length,
    };
  };

  const counts = getAppointmentCounts();

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Toplam Randevu</p>
                <p className="text-2xl font-bold">{counts.total}</p>
              </div>
              <CalendarIcon className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Bugün</p>
                <p className="text-2xl font-bold">{counts.today}</p>
              </div>
              <Clock className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Bekleyen</p>
                <p className="text-2xl font-bold">{counts.pending}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Yaklaşan</p>
                <p className="text-2xl font-bold">{counts.upcoming}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Appointments Card */}
      <Card>
        <CardHeader>
          <CardTitle>Randevu Yönetimi</CardTitle>
          <CardDescription>
            Tüm randevu taleplerinizi görüntüleyin ve yönetin
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {/* Filters */}
          <div className="space-y-4 mb-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="all">Tümü ({counts.total})</TabsTrigger>
                <TabsTrigger value="today">Bugün ({counts.today})</TabsTrigger>
                <TabsTrigger value="pending">Bekleyen ({counts.pending})</TabsTrigger>
                <TabsTrigger value="upcoming">Yaklaşan ({counts.upcoming})</TabsTrigger>
              </TabsList>
            </Tabs>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Müvekkil adı veya email ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full sm:w-auto">
                    <CalendarIcon className="w-4 h-4 mr-2" />
                    {dateFilter ? format(dateFilter, 'dd MMM yyyy', { locale: tr }) : 'Tarih seç'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={dateFilter}
                    onSelect={setDateFilter}
                    locale={tr}
                  />
                  {dateFilter && (
                    <div className="p-3 border-t">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => setDateFilter(undefined)}
                        className="w-full"
                      >
                        Temizle
                      </Button>
                    </div>
                  )}
                </PopoverContent>
              </Popover>
              
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-auto">
                  <SelectValue placeholder="Durum filtrele" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm Durumlar</SelectItem>
                  {Object.entries(APPOINTMENT_STATUSES).map(([key, status]) => (
                    <SelectItem key={key} value={key}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Appointments List */}
          {filteredAppointments.length === 0 ? (
            <div className="text-center py-8">
              <CalendarIcon className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Randevu bulunamadı</p>
              <p className="text-sm text-muted-foreground">Filtreleri değiştirerek tekrar deneyin</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAppointments.map((appointment) => {
                const statusInfo = APPOINTMENT_STATUSES[appointment.status];
                const StatusIcon = statusInfo.icon;
                
                return (
                  <div key={appointment.id} className="p-4 border rounded-lg hover:bg-secondary/50 transition-colors space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                          <User className="w-5 h-5 text-primary" />
                        </div>
                        
                        <div className="space-y-1">
                          <p className="font-medium">{appointment.clients?.name || 'İsimsiz'}</p>
                          <p className="text-sm text-muted-foreground">{appointment.clients?.email}</p>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                            <span className="flex items-center">
                              <CalendarIcon className="w-4 h-4 mr-1" />
                              {formatDate(appointment.appointment_date)}
                            </span>
                            <span className="flex items-center">
                              <Clock className="w-4 h-4 mr-1" />
                              {appointment.start_time.slice(0, 5)} - {appointment.end_time.slice(0, 5)}
                            </span>
                            <Badge variant={appointment.consultation_type === 'online' ? 'default' : 'secondary'}>
                              {appointment.consultation_type === 'online' ? 'Online' : 'Ofis'}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="font-bold text-primary">
                            {appointment.price.toLocaleString('tr-TR')} TL
                          </p>
                        </div>
                        
                        <Badge className={`${statusInfo.color} text-white`}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {statusInfo.label}
                        </Badge>
                        
                        <div className="flex space-x-2">
                          {appointment.status === 'pending' && (
                            <Button
                              size="sm"
                              onClick={() => handleStatusChange(appointment.id, 'confirmed')}
                              className="bg-green-500 hover:bg-green-600"
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Onayla
                            </Button>
                          )}
                          
                          {appointment.status === 'confirmed' && (
                            <Button
                              size="sm"
                              onClick={() => handleStatusChange(appointment.id, 'completed')}
                              className="bg-green-500 hover:bg-green-600"
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Tamamla
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {appointment.consultation_type === 'online' && appointment.meet_link && (
                      <div className="space-y-4">
                        <VideoMeetingLink
                          appointmentId={appointment.id}
                          meetingUrl={appointment.meet_link}
                          appointmentDate={formatDate(appointment.appointment_date)}
                          appointmentTime={`${appointment.start_time.slice(0, 5)} - ${appointment.end_time.slice(0, 5)}`}
                          lawyerName={lawyerName}
                          displayName={lawyerName}
                          userRole="lawyer"
                          status={appointment.status === 'confirmed' ? 'scheduled' : appointment.status as any}
                        />
                        <SecureMessaging appointmentId={appointment.id} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default LawyerAppointmentsManager;
