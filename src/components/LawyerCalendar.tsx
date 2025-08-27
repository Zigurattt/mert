import React, { useState, useEffect } from 'react';
import { format, addDays, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, parseISO, addHours, subHours } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Plus, 
  Trash2, 
  Edit, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  FileText,
  Scale,
  Users,
  ExternalLink,
  Download,
  Upload,
  Settings,
  RefreshCw
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface LegalEvent {
  id: string;
  title: string;
  description?: string;
  date: Date;
  startTime: string;
  endTime: string;
  type: 'hearing' | 'deadline' | 'meeting' | 'consultation' | 'court' | 'document' | 'other';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  caseNumber?: string;
  clientName?: string;
  location?: string;
  notes?: string;
  reminder?: number; // minutes before
  participants?: string[];
  attachments?: string[];
}

interface CalendarIntegration {
  type: 'google' | 'outlook';
  connected: boolean;
  email?: string;
  lastSync?: Date;
}

const HOUR_SLOTS = Array.from({ length: 13 }, (_, i) => 7 + i); // 7:00 to 19:00

const EVENT_TYPES = [
  { id: 'hearing', label: 'Duruşma', color: 'bg-red-500', icon: Scale },
  { id: 'deadline', label: 'Son Tarih', color: 'bg-yellow-500', icon: AlertTriangle },
  { id: 'meeting', label: 'Toplantı', color: 'bg-blue-500', icon: Users },
  { id: 'consultation', label: 'Danışmanlık', color: 'bg-green-500', icon: FileText },
  { id: 'court', label: 'Mahkeme', color: 'bg-purple-500', icon: Scale },
  { id: 'document', label: 'Belge Hazırlığı', color: 'bg-orange-500', icon: FileText },
  { id: 'other', label: 'Diğer', color: 'bg-gray-500', icon: Clock },
];

const PRIORITY_COLORS = {
  low: 'border-green-200 bg-green-50',
  medium: 'border-yellow-200 bg-yellow-50',
  high: 'border-orange-200 bg-orange-50',
  urgent: 'border-red-200 bg-red-50',
};

const LawyerCalendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  const [events, setEvents] = useState<LegalEvent[]>([
    {
      id: '1',
      title: 'Yılmaz vs. ABC Corp Duruşması',
      description: 'İstanbul Adliyesi, 15. Adliye Hukuk',
      date: new Date(),
      startTime: '10:00',
      endTime: '11:30',
      type: 'hearing',
      priority: 'high',
      status: 'confirmed',
      caseNumber: '2024/123',
      clientName: 'Ahmet Yılmaz',
      location: 'İstanbul Adliyesi',
    },
    {
      id: '2',
      title: 'Bilirkişi Raporu Son Tarih',
      description: 'Dava No: 2024/123',
      date: addDays(new Date(), 1),
      startTime: '09:00',
      endTime: '17:00',
      type: 'deadline',
      priority: 'urgent',
      status: 'pending',
      caseNumber: '2024/123',
    },
    {
      id: '3',
      title: 'Dilekçe Hazırlığı Ofis',
      date: addDays(new Date(), 2),
      startTime: '09:00',
      endTime: '12:00',
      type: 'document',
      priority: 'medium',
      status: 'pending',
      clientName: 'Fatma Demir',
    },
  ]);

  const [integrations, setIntegrations] = useState<CalendarIntegration[]>([
    { type: 'google', connected: false },
    { type: 'outlook', connected: false },
  ]);

  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false);
  const [isIntegrationOpen, setIsIntegrationOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<LegalEvent | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<LegalEvent | null>(null);
  const [isEventDetailOpen, setIsEventDetailOpen] = useState(false);

  const [newEvent, setNewEvent] = useState<Partial<LegalEvent>>({
    title: '',
    description: '',
    date: selectedDate,
    startTime: '09:00',
    endTime: '10:00',
    type: 'consultation',
    priority: 'medium',
    status: 'pending',
  });

  const { toast } = useToast();

  const getWeekDays = () => {
    const start = startOfWeek(currentDate, { weekStartsOn: 1 });
    const end = endOfWeek(currentDate, { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  };

  const getEventsForDate = (date: Date) => {
    return events.filter(event => isSameDay(event.date, date));
  };

  const getEventTypeInfo = (type: string) => {
    return EVENT_TYPES.find(t => t.id === type) || EVENT_TYPES[0];
  };

  const handleAddEvent = () => {
    if (!newEvent.title || !newEvent.date) {
      toast({
        title: "Hata",
        description: "Lütfen etkinlik başlığı ve tarih girin.",
        variant: "destructive",
      });
      return;
    }

    const event: LegalEvent = {
      id: Date.now().toString(),
      ...newEvent,
      date: newEvent.date!,
      title: newEvent.title!,
      startTime: newEvent.startTime!,
      endTime: newEvent.endTime!,
      type: newEvent.type as LegalEvent['type'],
      priority: newEvent.priority as LegalEvent['priority'],
      status: newEvent.status as LegalEvent['status'],
    };

    setEvents([...events, event]);
    setIsEventDialogOpen(false);
    setNewEvent({
      title: '',
      description: '',
      date: selectedDate,
      startTime: '09:00',
      endTime: '10:00',
      type: 'consultation',
      priority: 'medium',
      status: 'pending',
    });

    toast({
      title: "Etkinlik eklendi",
      description: "Yeni etkinlik başarıyla takvime eklendi.",
    });
  };

  const handleEditEvent = () => {
    if (!editingEvent) return;

    setEvents(events.map(e => e.id === editingEvent.id ? editingEvent : e));
    setEditingEvent(null);
    setIsEventDialogOpen(false);

    toast({
      title: "Etkinlik güncellendi",
      description: "Etkinlik bilgileri başarıyla güncellendi.",
    });
  };

  const handleDeleteEvent = (eventId: string) => {
    setEvents(events.filter(e => e.id !== eventId));
    toast({
      title: "Etkinlik silindi",
      description: "Etkinlik takvimden kaldırıldı.",
    });
  };

  const handleStatusChange = (eventId: string, newStatus: LegalEvent['status']) => {
    setEvents(events.map(e => 
      e.id === eventId ? { ...e, status: newStatus } : e
    ));

    toast({
      title: "Durum güncellendi",
      description: `Etkinlik durumu "${newStatus}" olarak değiştirildi.`,
    });
  };

  const handleCalendarIntegration = async (type: 'google' | 'outlook') => {
    // This would typically involve OAuth flow
    toast({
      title: "Entegrasyon",
      description: `${type === 'google' ? 'Google Calendar' : 'Outlook'} entegrasyonu yakında eklenecek.`,
    });
  };

  const syncWithExternalCalendar = async (type: 'google' | 'outlook') => {
    toast({
      title: "Senkronizasyon",
      description: `${type === 'google' ? 'Google Calendar' : 'Outlook'} ile senkronizasyon başlatıldı.`,
    });
  };

  const exportCalendar = () => {
    toast({
      title: "Dışa aktarım",
      description: "Takvim verileri ICS formatında dışa aktarılıyor.",
    });
  };

  const importCalendar = () => {
    toast({
      title: "İçe aktarım",
      description: "Takvim verilerini içe aktarın.",
    });
  };

  const getUpcomingEvents = () => {
    const upcoming = events
      .filter(event => event.date >= new Date())
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .slice(0, 3);
    return upcoming;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dava Takvimim</h1>
          <p className="text-muted-foreground">
            {format(currentDate, 'dd MMMM yyyy', { locale: tr })} haftası
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
            Bugün
          </Button>
          <Button variant="outline" size="sm" onClick={() => setIsIntegrationOpen(true)}>
            <Settings className="w-4 h-4 mr-1" />
            Entegrasyonlar
          </Button>
          <Button onClick={() => setIsEventDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />
            Yeni Etkinlik
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Calendar */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentDate(subHours(currentDate, 24 * 7))}
                  >
                    ←
                  </Button>
                  <h3 className="font-semibold">
                    {format(currentDate, 'dd MMMM yyyy', { locale: tr })}
                  </h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentDate(addHours(currentDate, 24 * 7))}
                  >
                    →
                  </Button>
                </div>
              </div>
            </CardHeader>
            
            <CardContent>
              {/* Week View */}
              <div className="space-y-4">
                {/* Week Header */}
                <div className="grid grid-cols-8 gap-1 border-b pb-2">
                  <div className="text-sm font-medium text-muted-foreground">Saat</div>
                  {getWeekDays().map((day) => (
                    <div key={day.getTime()} className="text-center">
                      <div className="text-sm font-medium">
                        {format(day, 'EEE', { locale: tr }).toUpperCase()}
                      </div>
                      <div className={cn(
                        "text-lg font-semibold",
                        isSameDay(day, new Date()) && "text-primary"
                      )}>
                        {format(day, 'dd')}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Week Grid */}
                <div className="relative">
                  {HOUR_SLOTS.map((hour) => (
                    <div key={hour} className="grid grid-cols-8 gap-1 border-b border-border/50 min-h-[60px]">
                      <div className="text-xs text-muted-foreground py-1">
                        {hour.toString().padStart(2, '0')}:00
                      </div>
                      {getWeekDays().map((day) => {
                        const dayEvents = getEventsForDate(day).filter(event => {
                          const eventHour = parseInt(event.startTime.split(':')[0]);
                          return eventHour === hour;
                        });

                        return (
                          <div key={`${day.getTime()}-${hour}`} className="relative min-h-[60px] border-r border-border/50">
                            {dayEvents.map((event) => {
                              const typeInfo = getEventTypeInfo(event.type);
                              const TypeIcon = typeInfo.icon;
                              
                              return (
                                <div
                                  key={event.id}
                                  className={cn(
                                    "absolute inset-x-1 top-1 p-1 rounded text-xs cursor-pointer",
                                    typeInfo.color,
                                    "text-white min-h-[50px]",
                                    PRIORITY_COLORS[event.priority]
                                  )}
                                  onClick={() => {
                                    setSelectedEvent(event);
                                    setIsEventDetailOpen(true);
                                  }}
                                >
                                  <div className="flex items-start space-x-1">
                                    <TypeIcon className="w-3 h-3 mt-0.5 flex-shrink-0" />
                                    <div className="flex-1 min-w-0">
                                      <p className="font-medium truncate">{event.title}</p>
                                      <p className="text-xs opacity-90 truncate">
                                        {event.startTime} - {event.endTime}
                                      </p>
                                      {event.caseNumber && (
                                        <p className="text-xs opacity-75">{event.caseNumber}</p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Mini Calendar */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Takvim</CardTitle>
            </CardHeader>
            <CardContent>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                className="rounded-md border-0"
                locale={tr}
              />
            </CardContent>
          </Card>

          {/* Upcoming Events */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Yaklaşan Etkinlikler</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {getUpcomingEvents().map((event) => {
                const typeInfo = getEventTypeInfo(event.type);
                const TypeIcon = typeInfo.icon;
                
                return (
                  <div
                    key={event.id}
                    className="p-3 border rounded-lg cursor-pointer hover:bg-secondary/50"
                    onClick={() => {
                      setSelectedEvent(event);
                      setIsEventDetailOpen(true);
                    }}
                  >
                    <div className="flex items-start space-x-2">
                      <div className={cn("w-2 h-2 rounded-full mt-2", typeInfo.color)} />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{event.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {format(event.date, 'dd MMM', { locale: tr })} - {event.startTime}
                        </p>
                        {event.status === 'pending' && (
                          <div className="flex space-x-1 mt-2">
                            <Button
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStatusChange(event.id, 'confirmed');
                              }}
                              className="h-6 text-xs bg-green-500 hover:bg-green-600"
                            >
                              Onayla
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingEvent(event);
                                setIsEventDialogOpen(true);
                              }}
                              className="h-6 text-xs"
                            >
                              Ertele
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {getUpcomingEvents().length === 0 && (
                <p className="text-center text-muted-foreground text-sm py-4">
                  Yaklaşan etkinlik yok
                </p>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Hızlı İşlemler</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" size="sm" className="w-full justify-start" onClick={exportCalendar}>
                <Download className="w-4 h-4 mr-2" />
                Dışa Aktar
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start" onClick={importCalendar}>
                <Upload className="w-4 h-4 mr-2" />
                İçe Aktar
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add/Edit Event Dialog */}
      <Dialog open={isEventDialogOpen} onOpenChange={setIsEventDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingEvent ? 'Etkinlik Düzenle' : 'Yeni Etkinlik Ekle'}
            </DialogTitle>
            <DialogDescription>
              Hukuki etkinlik bilgilerini girin
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>Etkinlik Başlığı</Label>
              <Input
                value={editingEvent?.title || newEvent.title}
                onChange={(e) => 
                  editingEvent 
                    ? setEditingEvent({...editingEvent, title: e.target.value})
                    : setNewEvent({...newEvent, title: e.target.value})
                }
                placeholder="Duruşma, toplantı, son tarih..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Etkinlik Türü</Label>
                <Select 
                  value={editingEvent?.type || newEvent.type}
                  onValueChange={(value) => 
                    editingEvent 
                      ? setEditingEvent({...editingEvent, type: value as LegalEvent['type']})
                      : setNewEvent({...newEvent, type: value as LegalEvent['type']})
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EVENT_TYPES.map((type) => {
                      const Icon = type.icon;
                      return (
                        <SelectItem key={type.id} value={type.id}>
                          <div className="flex items-center">
                            <Icon className="w-4 h-4 mr-2" />
                            {type.label}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Öncelik</Label>
                <Select 
                  value={editingEvent?.priority || newEvent.priority}
                  onValueChange={(value) => 
                    editingEvent 
                      ? setEditingEvent({...editingEvent, priority: value as LegalEvent['priority']})
                      : setNewEvent({...newEvent, priority: value as LegalEvent['priority']})
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Düşük</SelectItem>
                    <SelectItem value="medium">Orta</SelectItem>
                    <SelectItem value="high">Yüksek</SelectItem>
                    <SelectItem value="urgent">Acil</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Tarih</Label>
                <Input
                  type="date"
                  value={format(editingEvent?.date || newEvent.date || new Date(), 'yyyy-MM-dd')}
                  onChange={(e) => {
                    const date = parseISO(e.target.value);
                    editingEvent 
                      ? setEditingEvent({...editingEvent, date})
                      : setNewEvent({...newEvent, date});
                  }}
                />
              </div>

              <div>
                <Label>Başlangıç</Label>
                <Input
                  type="time"
                  value={editingEvent?.startTime || newEvent.startTime}
                  onChange={(e) => 
                    editingEvent 
                      ? setEditingEvent({...editingEvent, startTime: e.target.value})
                      : setNewEvent({...newEvent, startTime: e.target.value})
                  }
                />
              </div>

              <div>
                <Label>Bitiş</Label>
                <Input
                  type="time"
                  value={editingEvent?.endTime || newEvent.endTime}
                  onChange={(e) => 
                    editingEvent 
                      ? setEditingEvent({...editingEvent, endTime: e.target.value})
                      : setNewEvent({...newEvent, endTime: e.target.value})
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Dava No</Label>
                <Input
                  value={editingEvent?.caseNumber || newEvent.caseNumber || ''}
                  onChange={(e) => 
                    editingEvent 
                      ? setEditingEvent({...editingEvent, caseNumber: e.target.value})
                      : setNewEvent({...newEvent, caseNumber: e.target.value})
                  }
                  placeholder="2024/123"
                />
              </div>

              <div>
                <Label>Müvekkil</Label>
                <Input
                  value={editingEvent?.clientName || newEvent.clientName || ''}
                  onChange={(e) => 
                    editingEvent 
                      ? setEditingEvent({...editingEvent, clientName: e.target.value})
                      : setNewEvent({...newEvent, clientName: e.target.value})
                  }
                  placeholder="Müvekkil adı"
                />
              </div>
            </div>

            <div>
              <Label>Konum</Label>
              <Input
                value={editingEvent?.location || newEvent.location || ''}
                onChange={(e) => 
                  editingEvent 
                    ? setEditingEvent({...editingEvent, location: e.target.value})
                    : setNewEvent({...newEvent, location: e.target.value})
                }
                placeholder="Mahkeme, ofis, online..."
              />
            </div>

            <div>
              <Label>Açıklama</Label>
              <Textarea
                value={editingEvent?.description || newEvent.description || ''}
                onChange={(e) => 
                  editingEvent 
                    ? setEditingEvent({...editingEvent, description: e.target.value})
                    : setNewEvent({...newEvent, description: e.target.value})
                }
                placeholder="Etkinlik detayları..."
                rows={3}
              />
            </div>

            <div className="flex space-x-2">
              <Button 
                onClick={editingEvent ? handleEditEvent : handleAddEvent}
                className="flex-1"
              >
                {editingEvent ? 'Güncelle' : 'Ekle'}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsEventDialogOpen(false);
                  setEditingEvent(null);
                }}
                className="flex-1"
              >
                İptal
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Event Detail Dialog */}
      <Dialog open={isEventDetailOpen} onOpenChange={setIsEventDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Etkinlik Detayları</DialogTitle>
          </DialogHeader>
          
          {selectedEvent && (
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{selectedEvent.title}</h3>
                  <p className="text-muted-foreground">{selectedEvent.description}</p>
                </div>
                <Badge className={getEventTypeInfo(selectedEvent.type).color}>
                  {getEventTypeInfo(selectedEvent.type).label}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label className="text-xs text-muted-foreground">Tarih</Label>
                  <p>{format(selectedEvent.date, 'dd MMMM yyyy', { locale: tr })}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Saat</Label>
                  <p>{selectedEvent.startTime} - {selectedEvent.endTime}</p>
                </div>
                {selectedEvent.caseNumber && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Dava No</Label>
                    <p>{selectedEvent.caseNumber}</p>
                  </div>
                )}
                {selectedEvent.clientName && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Müvekkil</Label>
                    <p>{selectedEvent.clientName}</p>
                  </div>
                )}
                {selectedEvent.location && (
                  <div className="col-span-2">
                    <Label className="text-xs text-muted-foreground">Konum</Label>
                    <p>{selectedEvent.location}</p>
                  </div>
                )}
              </div>

              <div className="flex space-x-2">
                <Button
                  size="sm"
                  onClick={() => {
                    setEditingEvent(selectedEvent);
                    setIsEventDetailOpen(false);
                    setIsEventDialogOpen(true);
                  }}
                >
                  <Edit className="w-4 h-4 mr-1" />
                  Düzenle
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => {
                    handleDeleteEvent(selectedEvent.id);
                    setIsEventDetailOpen(false);
                  }}
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Sil
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Calendar Integration Dialog */}
      <Dialog open={isIntegrationOpen} onOpenChange={setIsIntegrationOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Takvim Entegrasyonları</DialogTitle>
            <DialogDescription>
              Google Calendar ve Outlook ile senkronize edin
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Google Calendar */}
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                  <CalendarIcon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-medium">Google Calendar</p>
                  <p className="text-sm text-muted-foreground">
                    {integrations.find(i => i.type === 'google')?.connected 
                      ? 'Bağlı' 
                      : 'Bağlı değil'}
                  </p>
                </div>
              </div>
              <div className="flex space-x-2">
                {integrations.find(i => i.type === 'google')?.connected ? (
                  <>
                    <Button size="sm" variant="outline" onClick={() => syncWithExternalCalendar('google')}>
                      <RefreshCw className="w-4 h-4 mr-1" />
                      Senkronize Et
                    </Button>
                    <Button size="sm" variant="destructive">
                      Bağlantıyı Kes
                    </Button>
                  </>
                ) : (
                  <Button size="sm" onClick={() => handleCalendarIntegration('google')}>
                    Bağlan
                  </Button>
                )}
              </div>
            </div>

            {/* Outlook */}
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <CalendarIcon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-medium">Outlook Calendar</p>
                  <p className="text-sm text-muted-foreground">
                    {integrations.find(i => i.type === 'outlook')?.connected 
                      ? 'Bağlı' 
                      : 'Bağlı değil'}
                  </p>
                </div>
              </div>
              <div className="flex space-x-2">
                {integrations.find(i => i.type === 'outlook')?.connected ? (
                  <>
                    <Button size="sm" variant="outline" onClick={() => syncWithExternalCalendar('outlook')}>
                      <RefreshCw className="w-4 h-4 mr-1" />
                      Senkronize Et
                    </Button>
                    <Button size="sm" variant="destructive">
                      Bağlantıyı Kes
                    </Button>
                  </>
                ) : (
                  <Button size="sm" onClick={() => handleCalendarIntegration('outlook')}>
                    Bağlan
                  </Button>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LawyerCalendar;