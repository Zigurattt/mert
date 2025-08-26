import React, { useState, useEffect } from 'react';
import { format, addDays, startOfWeek, isSameDay } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Clock, Plus, Trash2, Edit } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';

interface TimeSlot {
  id?: string;
  start_time: string;
  end_time: string;
  is_available: boolean;
}

interface AvailabilityData {
  date: string;
  slots: TimeSlot[];
}

export const LawyerAvailability: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [availability, setAvailability] = useState<AvailabilityData[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingSlot, setEditingSlot] = useState<TimeSlot | null>(null);
  const [newSlot, setNewSlot] = useState<TimeSlot>({
    start_time: '09:00',
    end_time: '10:00',
    is_available: true
  });
  const [lawyerId, setLawyerId] = useState<string | null>(null);

  useEffect(() => {
    getCurrentLawyer();
  }, []);

  useEffect(() => {
    if (lawyerId) {
      fetchAvailability();
    }
  }, [selectedDate, lawyerId]);

  const getCurrentLawyer = async () => {
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) return;

      const { data: lawyerData, error: lawyerError } = await supabase
        .from('lawyers')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (lawyerError) {
        toast({
          title: "Bilgi",
          description: "Avukat profili bulunamadı. Lütfen profilinizi tamamlayın.",
        });
        return;
      }

      setLawyerId(lawyerData.id);
    } catch (error) {
      console.error('Error getting current lawyer:', error);
    }
  };

  const fetchAvailability = async () => {
    if (!lawyerId) return;

    const formattedDate = format(selectedDate, 'yyyy-MM-dd');
    
    try {
      const { data, error } = await supabase
        .from('lawyer_availability')
        .select('*')
        .eq('lawyer_id', lawyerId)
        .eq('date', formattedDate)
        .order('start_time');

      if (error) throw error;

      const availabilityData: AvailabilityData = {
        date: formattedDate,
        slots: data || []
      };

      setAvailability([availabilityData]);
    } catch (error) {
      console.error('Error fetching availability:', error);
      toast({
        title: "Hata",
        description: "Müsaitlik bilgileri yüklenirken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  const handleAddSlot = async () => {
    if (!lawyerId || !selectedDate) return;

    try {
      const { error } = await supabase
        .from('lawyer_availability')
        .insert({
          lawyer_id: lawyerId,
          date: format(selectedDate, 'yyyy-MM-dd'),
          start_time: newSlot.start_time,
          end_time: newSlot.end_time,
          is_available: newSlot.is_available
        });

      if (error) throw error;

      toast({
        title: "Başarılı",
        description: "Müsaitlik saati eklendi.",
      });

      setIsDialogOpen(false);
      setNewSlot({
        start_time: '09:00',
        end_time: '10:00',
        is_available: true
      });
      fetchAvailability();
    } catch (error) {
      console.error('Error adding slot:', error);
      toast({
        title: "Hata",
        description: "Müsaitlik saati eklenirken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  const handleUpdateSlot = async () => {
    if (!editingSlot?.id) return;

    try {
      const { error } = await supabase
        .from('lawyer_availability')
        .update({
          start_time: editingSlot.start_time,
          end_time: editingSlot.end_time,
          is_available: editingSlot.is_available
        })
        .eq('id', editingSlot.id);

      if (error) throw error;

      toast({
        title: "Başarılı",
        description: "Müsaitlik saati güncellendi.",
      });

      setIsEditing(false);
      setEditingSlot(null);
      fetchAvailability();
    } catch (error) {
      console.error('Error updating slot:', error);
      toast({
        title: "Hata",
        description: "Müsaitlik saati güncellenirken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    try {
      const { error } = await supabase
        .from('lawyer_availability')
        .delete()
        .eq('id', slotId);

      if (error) throw error;

      toast({
        title: "Başarılı",
        description: "Müsaitlik saati silindi.",
      });

      fetchAvailability();
    } catch (error) {
      console.error('Error deleting slot:', error);
      toast({
        title: "Hata",
        description: "Müsaitlik saati silinirken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  const generateWeeklyTemplate = async () => {
    if (!lawyerId) return;

    const weekDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    const defaultSlots = [
      { start_time: '09:00', end_time: '10:00' },
      { start_time: '10:00', end_time: '11:00' },
      { start_time: '11:00', end_time: '12:00' },
      { start_time: '14:00', end_time: '15:00' },
      { start_time: '15:00', end_time: '16:00' },
      { start_time: '16:00', end_time: '17:00' }
    ];

    try {
      const today = new Date();
      const slotsToInsert = [];

      for (let i = 0; i < 7; i++) {
        const date = addDays(today, i);
        const dayName = format(date, 'EEEE').toLowerCase();
        
        if (weekDays.includes(dayName)) {
          for (const slot of defaultSlots) {
            slotsToInsert.push({
              lawyer_id: lawyerId,
              date: format(date, 'yyyy-MM-dd'),
              start_time: slot.start_time,
              end_time: slot.end_time,
              is_available: true
            });
          }
        }
      }

      const { error } = await supabase
        .from('lawyer_availability')
        .upsert(slotsToInsert, { onConflict: 'lawyer_id,date,start_time' });

      if (error) throw error;

      toast({
        title: "Başarılı",
        description: "Haftalık müsaitlik şablonu oluşturuldu.",
      });

      fetchAvailability();
    } catch (error) {
      console.error('Error generating weekly template:', error);
      toast({
        title: "Hata",
        description: "Haftalık şablon oluşturulurken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  const currentDateSlots = availability.find(a => a.date === format(selectedDate, 'yyyy-MM-dd'))?.slots || [];

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Müsaitlik Takvimi
          </CardTitle>
          <Button onClick={generateWeeklyTemplate} variant="outline" size="sm">
            Haftalık Şablon Oluştur
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Calendar */}
        <div className="space-y-4">
          <Label className="text-base font-medium">Tarih Seçin</Label>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={(date) => date && setSelectedDate(date)}
            disabled={(date) => date < new Date()}
            className="rounded-md border w-fit mx-auto"
            locale={tr}
          />
        </div>

        {/* Time Slots for Selected Date */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-base font-medium">
              {format(selectedDate, 'dd MMMM yyyy', { locale: tr })} - Müsaitlik Saatleri
            </Label>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Saat Ekle
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Yeni Müsaitlik Saati</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="start_time">Başlangıç Saati</Label>
                      <Input
                        id="start_time"
                        type="time"
                        value={newSlot.start_time}
                        onChange={(e) => setNewSlot({ ...newSlot, start_time: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="end_time">Bitiş Saati</Label>
                      <Input
                        id="end_time"
                        type="time"
                        value={newSlot.end_time}
                        onChange={(e) => setNewSlot({ ...newSlot, end_time: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="is_available"
                      checked={newSlot.is_available}
                      onCheckedChange={(checked) => setNewSlot({ ...newSlot, is_available: checked })}
                    />
                    <Label htmlFor="is_available">Müsait</Label>
                  </div>
                  <Button onClick={handleAddSlot} className="w-full">
                    Ekle
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {currentDateSlots.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Bu tarih için müsaitlik saati eklenmemiş.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {currentDateSlots.map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-medium">
                      {slot.start_time.slice(0, 5)} - {slot.end_time.slice(0, 5)}
                    </span>
                    <Badge variant={slot.is_available ? "default" : "secondary"}>
                      {slot.is_available ? 'Müsait' : 'Dolu'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingSlot(slot);
                        setIsEditing(true);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => slot.id && handleDeleteSlot(slot.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Edit Dialog */}
        <Dialog open={isEditing} onOpenChange={setIsEditing}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Müsaitlik Saatini Düzenle</DialogTitle>
            </DialogHeader>
            {editingSlot && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit_start_time">Başlangıç Saati</Label>
                    <Input
                      id="edit_start_time"
                      type="time"
                      value={editingSlot.start_time}
                      onChange={(e) => setEditingSlot({ ...editingSlot, start_time: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit_end_time">Bitiş Saati</Label>
                    <Input
                      id="edit_end_time"
                      type="time"
                      value={editingSlot.end_time}
                      onChange={(e) => setEditingSlot({ ...editingSlot, end_time: e.target.value })}
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="edit_is_available"
                    checked={editingSlot.is_available}
                    onCheckedChange={(checked) => setEditingSlot({ ...editingSlot, is_available: checked })}
                  />
                  <Label htmlFor="edit_is_available">Müsait</Label>
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => setIsEditing(false)}>
                    İptal
                  </Button>
                  <Button className="flex-1" onClick={handleUpdateSlot}>
                    Güncelle
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};