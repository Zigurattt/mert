import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  User, 
  Phone, 
  Mail, 
  FileText, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Plus,
  Eye,
  Edit,
  Trash2,
  Filter
} from 'lucide-react';
import { format, addDays, isToday, isTomorrow, isYesterday } from 'date-fns';
import { tr } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface Appointment {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  serviceType: string;
  appointmentDate: Date;
  startTime: string;
  endTime: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rescheduled';
  price: number;
  notes?: string;
  consultationType: 'online' | 'office';
  createdAt: Date;
  rescheduleReason?: string;
  cancellationReason?: string;
}

const APPOINTMENT_STATUSES = {
  pending: { label: 'Bekliyor', color: 'bg-yellow-500', icon: AlertCircle },
  confirmed: { label: 'Onaylandı', color: 'bg-blue-500', icon: CheckCircle },
  completed: { label: 'Tamamlandı', color: 'bg-green-500', icon: CheckCircle },
  cancelled: { label: 'İptal Edildi', color: 'bg-red-500', icon: XCircle },
  rescheduled: { label: 'Ertelendi', color: 'bg-orange-500', icon: Clock },
};

const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00'
];

const LawyerAppointmentsManager: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([
    {
      id: '1',
      clientName: 'Ahmet Yılmaz',
      clientEmail: 'ahmet@email.com',
      clientPhone: '+90 532 123 4567',
      serviceType: 'Hukuki Danışmanlık',
      appointmentDate: new Date(),
      startTime: '14:00',
      endTime: '15:00',
      status: 'pending',
      price: 3500,
      consultationType: 'office',
      createdAt: new Date(),
      notes: 'Boşanma davası hakkında danışmanlık',
    },
    {
      id: '2',
      clientName: 'Fatma Demir',
      clientEmail: 'fatma@email.com',
      clientPhone: '+90 533 987 6543',
      serviceType: 'İş Hukuku Danışmanlığı',
      appointmentDate: addDays(new Date(), 1),
      startTime: '10:00',
      endTime: '11:00',
      status: 'confirmed',
      price: 4000,
      consultationType: 'online',
      createdAt: new Date(),
      notes: 'İş yerinde mobbing sorunu',
    },
  ]);

  const [filteredAppointments, setFilteredAppointments] = useState<Appointment[]>(appointments);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [isRescheduleDialogOpen, setIsRescheduleDialogOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState<Date | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const [rescheduleData, setRescheduleData] = useState({
    date: undefined as Date | undefined,
    startTime: '',
    endTime: '',
    reason: '',
  });

  const [cancellationReason, setCancellationReason] = useState('');

  const { toast } = useToast();

  useEffect(() => {
    filterAppointments();
  }, [appointments, searchTerm, dateFilter, statusFilter, activeTab]);

  const filterAppointments = () => {
    let filtered = [...appointments];

    // Tab filter
    const today = new Date();
    switch (activeTab) {
      case 'today':
        filtered = filtered.filter(app => isToday(app.appointmentDate));
        break;
      case 'pending':
        filtered = filtered.filter(app => app.status === 'pending');
        break;
      case 'upcoming':
        filtered = filtered.filter(app => 
          app.appointmentDate >= today && 
          (app.status === 'confirmed' || app.status === 'pending')
        );
        break;
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(app =>
        app.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.serviceType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.clientEmail.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Date filter
    if (dateFilter) {
      filtered = filtered.filter(app =>
        format(app.appointmentDate, 'yyyy-MM-dd') === format(dateFilter, 'yyyy-MM-dd')
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(app => app.status === statusFilter);
    }

    setFilteredAppointments(filtered);
  };

  const handleStatusChange = (appointmentId: string, newStatus: Appointment['status']) => {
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
  };

  const handleReschedule = () => {
    if (!selectedAppointment || !rescheduleData.date || !rescheduleData.startTime || !rescheduleData.endTime) {
      toast({
        title: "Hata",
        description: "Lütfen tüm alanları doldurun.",
        variant: "destructive",
      });
      return;
    }

    setAppointments(prev =>
      prev.map(app =>
        app.id === selectedAppointment.id
          ? {
              ...app,
              appointmentDate: rescheduleData.date!,
              startTime: rescheduleData.startTime,
              endTime: rescheduleData.endTime,
              status: 'rescheduled' as const,
              rescheduleReason: rescheduleData.reason,
            }
          : app
      )
    );

    toast({
      title: "Randevu ertelendi",
      description: "Randevu başarıyla yeni tarihe ertelendi.",
    });

    setIsRescheduleDialogOpen(false);
    setRescheduleData({ date: undefined, startTime: '', endTime: '', reason: '' });
  };

  const handleCancel = () => {
    if (!selectedAppointment || !cancellationReason) {
      toast({
        title: "Hata",
        description: "Lütfen iptal nedenini belirtin.",
        variant: "destructive",
      });
      return;
    }

    setAppointments(prev =>
      prev.map(app =>
        app.id === selectedAppointment.id
          ? {
              ...app,
              status: 'cancelled' as const,
              cancellationReason,
            }
          : app
      )
    );

    toast({
      title: "Randevu iptal edildi",
      description: "Randevu başarıyla iptal edildi.",
    });

    setIsCancelDialogOpen(false);
    setCancellationReason('');
  };

  const formatDate = (date: Date) => {
    if (isToday(date)) return 'Bugün';
    if (isTomorrow(date)) return 'Yarın';
    if (isYesterday(date)) return 'Dün';
    return format(date, 'dd MMM yyyy', { locale: tr });
  };

  const getAppointmentCounts = () => {
    const today = new Date();
    return {
      total: appointments.length,
      today: appointments.filter(app => isToday(app.appointmentDate)).length,
      pending: appointments.filter(app => app.status === 'pending').length,
      upcoming: appointments.filter(app => 
        app.appointmentDate >= today && 
        (app.status === 'confirmed' || app.status === 'pending')
      ).length,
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
                  placeholder="Müvekkil adı, email veya hizmet türü ara..."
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
                  <div key={appointment.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-secondary/50 transition-colors">
                    <div className="flex items-start space-x-4">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      
                      <div className="space-y-1">
                        <p className="font-medium">{appointment.clientName}</p>
                        <p className="text-sm text-muted-foreground">{appointment.serviceType}</p>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <span className="flex items-center">
                            <CalendarIcon className="w-4 h-4 mr-1" />
                            {formatDate(appointment.appointmentDate)}
                          </span>
                          <span className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {appointment.startTime} - {appointment.endTime}
                          </span>
                          <Badge variant={appointment.consultationType === 'online' ? 'default' : 'secondary'}>
                            {appointment.consultationType === 'online' ? 'Online' : 'Ofis'}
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
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedAppointment(appointment);
                            setIsDetailDialogOpen(true);
                          }}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        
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
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedAppointment(appointment);
                                setIsRescheduleDialogOpen(true);
                              }}
                            >
                              <Clock className="w-4 h-4 mr-1" />
                              Ertele
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedAppointment(appointment);
                                setIsCancelDialogOpen(true);
                              }}
                              className="text-destructive hover:text-destructive"
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              İptal
                            </Button>
                          </>
                        )}
                        
                        {appointment.status === 'confirmed' && (
                          <Button
                            size="sm"
                            onClick={() => handleStatusChange(appointment.id, 'completed')}
                            className="bg-blue-500 hover:bg-blue-600"
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Tamamla
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Randevu Detayları</DialogTitle>
          </DialogHeader>
          
          {selectedAppointment && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Müvekkil Adı</Label>
                  <p className="font-medium">{selectedAppointment.clientName}</p>
                </div>
                <div>
                  <Label>Email</Label>
                  <p className="font-medium">{selectedAppointment.clientEmail}</p>
                </div>
                <div>
                  <Label>Telefon</Label>
                  <p className="font-medium">{selectedAppointment.clientPhone}</p>
                </div>
                <div>
                  <Label>Hizmet Türü</Label>
                  <p className="font-medium">{selectedAppointment.serviceType}</p>
                </div>
                <div>
                  <Label>Tarih</Label>
                  <p className="font-medium">{formatDate(selectedAppointment.appointmentDate)}</p>
                </div>
                <div>
                  <Label>Saat</Label>
                  <p className="font-medium">{selectedAppointment.startTime} - {selectedAppointment.endTime}</p>
                </div>
                <div>
                  <Label>Danışma Türü</Label>
                  <p className="font-medium">
                    {selectedAppointment.consultationType === 'online' ? 'Online' : 'Ofis'}
                  </p>
                </div>
                <div>
                  <Label>Ücret</Label>
                  <p className="font-medium text-primary">
                    {selectedAppointment.price.toLocaleString('tr-TR')} TL
                  </p>
                </div>
              </div>
              
              {selectedAppointment.notes && (
                <div>
                  <Label>Notlar</Label>
                  <p className="mt-1 p-3 bg-secondary rounded-md">{selectedAppointment.notes}</p>
                </div>
              )}
              
              {selectedAppointment.rescheduleReason && (
                <div>
                  <Label>Erteleme Nedeni</Label>
                  <p className="mt-1 p-3 bg-orange-50 rounded-md">{selectedAppointment.rescheduleReason}</p>
                </div>
              )}
              
              {selectedAppointment.cancellationReason && (
                <div>
                  <Label>İptal Nedeni</Label>
                  <p className="mt-1 p-3 bg-red-50 rounded-md">{selectedAppointment.cancellationReason}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reschedule Dialog */}
      <Dialog open={isRescheduleDialogOpen} onOpenChange={setIsRescheduleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Randevuyu Ertele</DialogTitle>
            <DialogDescription>
              Randevu için yeni tarih ve saat seçin
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>Yeni Tarih</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start">
                    <CalendarIcon className="w-4 h-4 mr-2" />
                    {rescheduleData.date ? format(rescheduleData.date, 'dd MMM yyyy', { locale: tr }) : 'Tarih seç'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={rescheduleData.date}
                    onSelect={(date) => setRescheduleData({...rescheduleData, date})}
                    locale={tr}
                    disabled={(date) => date < new Date()}
                  />
                </PopoverContent>
              </Popover>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Başlangıç Saati</Label>
                <Select value={rescheduleData.startTime} onValueChange={(value) => setRescheduleData({...rescheduleData, startTime: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Saat seç" />
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_SLOTS.map((time) => (
                      <SelectItem key={time} value={time}>{time}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>Bitiş Saati</Label>
                <Select value={rescheduleData.endTime} onValueChange={(value) => setRescheduleData({...rescheduleData, endTime: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Saat seç" />
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_SLOTS.map((time) => (
                      <SelectItem key={time} value={time}>{time}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <Label>Erteleme Nedeni</Label>
              <Textarea
                value={rescheduleData.reason}
                onChange={(e) => setRescheduleData({...rescheduleData, reason: e.target.value})}
                placeholder="Erteleme nedeninizi belirtin"
              />
            </div>
            
            <div className="flex space-x-2">
              <Button onClick={handleReschedule} className="flex-1">
                Ertele
              </Button>
              <Button variant="outline" onClick={() => setIsRescheduleDialogOpen(false)} className="flex-1">
                İptal
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Cancel Dialog */}
      <Dialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Randevuyu İptal Et</DialogTitle>
            <DialogDescription>
              Randevuyu iptal etmek istediğinizden emin misiniz?
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>İptal Nedeni</Label>
              <Textarea
                value={cancellationReason}
                onChange={(e) => setCancellationReason(e.target.value)}
                placeholder="İptal nedeninizi belirtin"
                required
              />
            </div>
            
            <div className="flex space-x-2">
              <Button onClick={handleCancel} variant="destructive" className="flex-1">
                İptal Et
              </Button>
              <Button variant="outline" onClick={() => setIsCancelDialogOpen(false)} className="flex-1">
                Vazgeç
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LawyerAppointmentsManager;