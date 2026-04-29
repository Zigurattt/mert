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
  Video,
  AlertTriangle,
  Ban,
  Building2
} from 'lucide-react';
import { format, isToday, isTomorrow, isYesterday, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useCaseRealtime } from '@/hooks/useCaseRealtime';
import { cn } from '@/lib/utils';
import VideoMeetingLink from './VideoMeetingLink';
import { SecureMessaging } from './SecureMessaging';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import AppointmentWorkflowStatus from './AppointmentWorkflowStatus';
import { lawyerAcceptsAppointment, lawyerRejectsAppointment } from '@/utils/workflowActions';
import AppointmentsCalendarView from '@/components/appointments/AppointmentsCalendarView';
import { LayoutList, CalendarDays } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Appointment {
  id: string;
  client_id: string;
  lawyer_id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  consultation_type: 'online' | 'office' | string;
  lawyer_net_amount: number;
  grand_total: number;
  notes?: string;
  meet_link?: string;
  payment_status?: string;
  workflow_status?: string;
  created_at: string;
  clients?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  };
}

const APPOINTMENT_STATUSES = {
  pending: { label: 'Bekliyor', color: 'bg-charcoal', icon: AlertCircle },
  confirmed: { label: 'Onaylandı', color: 'bg-bordo', icon: CheckCircle },
  completed: { label: 'Tamamlandı', color: 'bg-green-500', icon: CheckCircle },
  cancelled: { label: 'İptal Edildi', color: 'bg-red-500', icon: XCircle },
};

const MAX_MONTHLY_REJECTIONS = 3;
const DEPOSIT_AMOUNT = 1000;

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
  const [rejectionCount, setRejectionCount] = useState(0);
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [selectedAppointmentForRejection, setSelectedAppointmentForRejection] = useState<Appointment | null>(null);
  const [rejectionLimitReached, setRejectionLimitReached] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchLawyerProfile();
    }
  }, [user]);

  useEffect(() => {
    if (lawyerId) {
      fetchAppointments();
      fetchRejectionCount();
    }
  }, [lawyerId]);

  useEffect(() => {
    filterAppointments();
  }, [appointments, searchTerm, dateFilter, statusFilter, activeTab]);

  // Realtime: new/updated appointments
  useCaseRealtime({
    table: "appointments",
    filter: lawyerId ? `lawyer_id=eq.${lawyerId}` : undefined,
    onInsert: () => {
      if (lawyerId) {
        fetchAppointments();
        toast({
          title: "Yeni Randevu",
          description: "Yeni bir randevu talebi geldi.",
        });
      }
    },
    onUpdate: () => lawyerId && fetchAppointments(),
    enabled: !!lawyerId,
  });

  const fetchRejectionCount = async () => {
    if (!lawyerId) return;
    
    try {
      const monthYear = format(new Date(), 'yyyy-MM');
      const { data, error } = await supabase
        .from('lawyer_rejection_limits')
        .select('rejection_count')
        .eq('lawyer_id', lawyerId)
        .eq('month_year', monthYear)
        .single();

      if (data) {
        setRejectionCount(data.rejection_count);
        setRejectionLimitReached(data.rejection_count >= MAX_MONTHLY_REJECTIONS);
      }
    } catch (error) {
      console.error('Error fetching rejection count:', error);
    }
  };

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
    } catch (error: any) {
      console.error('Error fetching appointments:', error);
      const details = error?.message ? `: ${error.message}` : '';
      toast({
        title: "Hata",
        description: `Randevular yüklenirken bir hata oluştu${details}`,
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
                    price: appointment.lawyer_net_amount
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

  const handleRejectClick = (appointment: Appointment) => {
    if (rejectionLimitReached) {
      toast({
        title: "Ret Hakkınız Doldu",
        description: `Bu ay için ${MAX_MONTHLY_REJECTIONS} ret hakkınızı kullandınız. Daha fazla ret yapamazsınız.`,
        variant: "destructive",
      });
      return;
    }
    setSelectedAppointmentForRejection(appointment);
    setShowRejectionModal(true);
  };

  const handleConfirmRejection = async () => {
    if (!selectedAppointmentForRejection || !lawyerId) return;

    try {
      // 1. Randevuyu iptal et
      const { error: appointmentError } = await supabase
        .from('appointments')
        .update({ status: 'cancelled' })
        .eq('id', selectedAppointmentForRejection.id);

      if (appointmentError) throw appointmentError;

      // 2. Ret sayısını artır
      const monthYear = format(new Date(), 'yyyy-MM');
      const { data: rejectionData, error: rejectionError } = await supabase.rpc(
        'record_lawyer_rejection',
        { p_lawyer_id: lawyerId }
      );

      if (rejectionError) throw rejectionError;

      // 3. Müvekkile depozitoyu iade et
      if (selectedAppointmentForRejection.clients) {
        const { error: refundError } = await supabase
          .from('payment_transactions')
          .insert({
            client_id: selectedAppointmentForRejection.client_id,
            appointment_id: selectedAppointmentForRejection.id,
            amount: DEPOSIT_AMOUNT,
            transaction_type: 'refund',
            status: 'completed',
            description: `${lawyerName} tarafından randevu reddedildi - Depozito iadesi`,
            metadata: {
              lawyer_id: lawyerId,
              lawyer_name: lawyerName,
              rejection_reason: 'Avukat tarafından reddedildi'
            }
          });

        if (refundError) console.error('Refund error:', refundError);
      }

      // 4. Müvekkile bildirim gönder
      if (selectedAppointmentForRejection.clients) {
        const { data: clientData } = await supabase
          .from('clients')
          .select('user_id, email, name')
          .eq('id', selectedAppointmentForRejection.client_id)
          .single();

        if (clientData) {
          // Bildirim oluştur
          await supabase
            .from('notifications')
            .insert({
              user_id: clientData.user_id,
              title: 'Randevu Reddedildi',
              message: `${lawyerName} randevu talebinizi reddetti. ${DEPOSIT_AMOUNT.toLocaleString('tr-TR')} TL depozito bakiyenize iade edildi. Başka bir avukata başvurabilirsiniz.`,
              type: 'appointment_rejected',
              related_id: selectedAppointmentForRejection.id,
              related_type: 'appointment'
            });

          // Email gönder
          if (clientData.email) {
            await supabase.functions.invoke('send-email-notification', {
              body: {
                to: clientData.email,
                subject: 'Randevu Reddedildi - AvukatımDan',
                template: 'appointment_cancelled',
                data: {
                  clientName: clientData.name,
                  lawyerName: lawyerName,
                  message: `Randevu talebiniz reddedildi. ${DEPOSIT_AMOUNT.toLocaleString('tr-TR')} TL depozito bakiyenize iade edilmiştir. Başka bir avukata başvurabilirsiniz veya ücretinizi geri alabilirsiniz.`
                }
              }
            });
          }
        }
      }

      // State güncelle
      const newRejectionCount = rejectionData || (rejectionCount + 1);
      setRejectionCount(newRejectionCount);
      setRejectionLimitReached(newRejectionCount >= MAX_MONTHLY_REJECTIONS);

      setAppointments(prev =>
        prev.map(app =>
          app.id === selectedAppointmentForRejection.id
            ? { ...app, status: 'cancelled' }
            : app
        )
      );

      toast({
        title: "Randevu Reddedildi",
        description: `Bu ay ${newRejectionCount}/${MAX_MONTHLY_REJECTIONS} ret hakkı kullandınız.`,
      });

      setShowRejectionModal(false);
      setSelectedAppointmentForRejection(null);
    } catch (error) {
      console.error('Error rejecting appointment:', error);
      toast({
        title: "Hata",
        description: "Randevu reddedilirken bir hata oluştu.",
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
              <Clock className="w-8 h-8 text-bordo" />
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
              <AlertCircle className="w-8 h-8 text-charcoal" />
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

      {/* Ret Hakkı Uyarısı */}
      <Card className={`${rejectionLimitReached ? 'border-red-500 bg-red-50 dark:bg-red-950/20' : 'border-charcoal bg-charcoal/10'}`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {rejectionLimitReached ? (
                <Ban className="w-6 h-6 text-red-500" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-charcoal" />
              )}
              <div>
                <p className="font-medium">
                  {rejectionLimitReached 
                    ? 'Bu Ay İçin Ret Hakkınız Doldu' 
                    : 'Aylık Ret Hakkı'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {rejectionLimitReached 
                    ? 'Artık randevu reddedemezsiniz. Lütfen bekleyen randevuları onaylayın.' 
                    : `Bu ay ${MAX_MONTHLY_REJECTIONS - rejectionCount} ret hakkınız kaldı.`}
                </p>
              </div>
            </div>
            <Badge variant={rejectionLimitReached ? 'destructive' : 'secondary'}>
              {rejectionCount}/{MAX_MONTHLY_REJECTIONS}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Main Appointments Card */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
          <div>
            <CardTitle>Randevu Yönetimi</CardTitle>
            <CardDescription>
              Tüm randevu taleplerinizi görüntüleyin ve yönetin
            </CardDescription>
          </div>
          <div className="inline-flex items-center rounded-md border p-0.5 bg-muted/40 shrink-0">
            <Button
              type="button"
              size="sm"
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              className={cn(
                'h-8 px-3 gap-1.5',
                viewMode === 'list' && 'bg-[hsl(var(--bordo))] text-[hsl(var(--bordo-foreground))] hover:bg-[hsl(var(--bordo))]'
              )}
              onClick={() => setViewMode('list')}
            >
              <LayoutList className="w-3.5 h-3.5" /> Liste
            </Button>
            <Button
              type="button"
              size="sm"
              variant={viewMode === 'calendar' ? 'default' : 'ghost'}
              className={cn(
                'h-8 px-3 gap-1.5',
                viewMode === 'calendar' && 'bg-[hsl(var(--bordo))] text-[hsl(var(--bordo-foreground))] hover:bg-[hsl(var(--bordo))]'
              )}
              onClick={() => setViewMode('calendar')}
            >
              <CalendarDays className="w-3.5 h-3.5" /> Takvim
            </Button>
          </div>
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

          {/* Appointments View */}
          {viewMode === 'calendar' ? (
            <AppointmentsCalendarView
              appointments={filteredAppointments as any}
              perspective="lawyer"
            />
          ) : filteredAppointments.length === 0 ? (
            <div className="text-center py-12">
              <CalendarIcon className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground font-medium">Randevu bulunamadı</p>
              <p className="text-sm text-muted-foreground mt-1">Filtreleri değiştirerek tekrar deneyin</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAppointments.map((appointment) => {
                const statusInfo = APPOINTMENT_STATUSES[appointment.status];
                const StatusIcon = statusInfo.icon;
                const isPending = appointment.status === 'pending';

                return (
                  <div
                    key={appointment.id}
                    className={cn(
                      "p-4 border rounded-lg hover:bg-secondary/50 transition-all space-y-4 animate-fade-in",
                      isPending && "border-l-4 border-l-amber-500 bg-charcoal/5"
                    )}
                  >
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
                            <Badge variant={appointment.consultation_type === 'online' ? 'default' : 'secondary'} className="flex items-center gap-1">
                              {appointment.consultation_type === 'online' ? (
                                <>
                                  <Video className="w-3 h-3" />
                                  Online
                                </>
                              ) : (
                                <>
                                  <Building2 className="w-3 h-3" />
                                  Ofis
                                </>
                              )}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="font-bold text-primary">
                            {(appointment.lawyer_net_amount || 0).toLocaleString('tr-TR')} TL
                          </p>
                        </div>
                        
                        <Badge className={`${statusInfo.color} text-white`}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {statusInfo.label}
                        </Badge>
                        
                        <div className="flex space-x-2">
                          {appointment.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => handleStatusChange(appointment.id, 'confirmed')}
                                className="bg-green-500 hover:bg-green-600"
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Onayla
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleRejectClick(appointment)}
                                disabled={rejectionLimitReached}
                              >
                                <XCircle className="w-4 h-4 mr-1" />
                                Reddet
                              </Button>
                            </>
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

                    {/* Workflow Status */}
                    {appointment.workflow_status && appointment.workflow_status !== 'deposit_pending' && (
                      <AppointmentWorkflowStatus
                        appointmentId={appointment.id}
                        workflowStatus={appointment.workflow_status}
                        userType="lawyer"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rejection Confirmation Modal */}
      <Dialog open={showRejectionModal} onOpenChange={setShowRejectionModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Randevu Reddetme Onayı
            </DialogTitle>
            <DialogDescription className="space-y-4 pt-4">
              <p>
                <strong>{selectedAppointmentForRejection?.clients?.name || 'Müvekkil'}</strong> adlı müvekkilin randevusunu reddetmek üzeresiniz.
              </p>
              
              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tarih:</span>
                  <span>{selectedAppointmentForRejection && formatDate(selectedAppointmentForRejection.appointment_date)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Saat:</span>
                  <span>{selectedAppointmentForRejection?.start_time?.slice(0, 5)} - {selectedAppointmentForRejection?.end_time?.slice(0, 5)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Ücret:</span>
                  <span>{(selectedAppointmentForRejection?.lawyer_net_amount || 0)?.toLocaleString('tr-TR')} TL</span>
                </div>
              </div>

              <div className="bg-charcoal border border-charcoal rounded-lg p-3">
                <p className="text-xs text-charcoal">
                  <strong>Önemli:</strong> Reddedildiğinde müvekkilin {DEPOSIT_AMOUNT.toLocaleString('tr-TR')} TL depozitosu iade edilecektir. 
                  Bu ay için <strong>{MAX_MONTHLY_REJECTIONS - rejectionCount - 1}</strong> ret hakkınız kalacaktır.
                </p>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowRejectionModal(false)}>
              İptal
            </Button>
            <Button variant="destructive" onClick={handleConfirmRejection}>
              <XCircle className="h-4 w-4 mr-2" />
              Randevuyu Reddet
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LawyerAppointmentsManager;
