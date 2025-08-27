import React, { useState } from 'react';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar as CalendarIcon, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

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

const LawyerCalendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const { toast } = useToast();

  // Simplified mock events
  const [events] = useState<LegalEvent[]>([
    {
      id: '1',
      title: 'Test Event',
      date: new Date(),
      startTime: '10:00',
      endTime: '11:00',
      type: 'consultation',
      priority: 'medium',
      status: 'pending',
    },
  ]);

  return (
    <div className="space-y-6">
      {/* Simplified Header */}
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
          <Button onClick={() => toast({ title: "Özellik", description: "Yakında eklenecek" })}>
            <Plus className="w-4 h-4 mr-1" />
            Yeni Etkinlik
          </Button>
        </div>
      </div>

      {/* Simplified Calendar */}
      <Card>
        <CardHeader>
          <CardTitle>Takvim</CardTitle>
          <CardDescription>
            Dava takviminizi görüntüleyin ve yönetin.
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                locale={tr}
                className="rounded-md border"
              />
            </div>
            
            <div className="space-y-4">
              <h3 className="font-semibold">
                Seçili Tarih: {format(selectedDate, 'dd MMMM yyyy', { locale: tr })}
              </h3>
              
              {events.length === 0 ? (
                <div className="text-center py-8">
                  <CalendarIcon className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Bu tarihte etkinlik bulunmuyor</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {events.map((event) => (
                    <div key={event.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{event.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {event.startTime} - {event.endTime}
                        </p>
                      </div>
                      <Badge variant="secondary">
                        {event.type}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LawyerCalendar;