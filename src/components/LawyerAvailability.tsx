import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Trash2, Edit, Calendar as CalendarIcon, Copy } from "lucide-react";
import { format, addDays } from "date-fns";
import { tr } from "date-fns/locale";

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

export const LawyerAvailability = () => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [availabilityData, setAvailabilityData] = useState<{ [key: string]: TimeSlot[] }>({});
  const [lawyerId, setLawyerId] = useState<string | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isBulkAddDialogOpen, setIsBulkAddDialogOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<TimeSlot | null>(null);
  const [newSlot, setNewSlot] = useState<TimeSlot>({
    start_time: "09:00",
    end_time: "10:00",
    is_available: true,
  });
  const [bulkDays, setBulkDays] = useState<number>(7);
  const [bulkStartTime, setBulkStartTime] = useState("09:00");
  const [bulkEndTime, setBulkEndTime] = useState("18:00");
  const [bulkSlotDuration, setBulkSlotDuration] = useState(60);

  useEffect(() => {
    getCurrentLawyer();
  }, []);

  useEffect(() => {
    if (selectedDate && lawyerId) {
      fetchAvailability();
    }
  }, [selectedDate, lawyerId]);

  const getCurrentLawyer = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: lawyer } = await supabase
      .from("lawyers")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (lawyer) setLawyerId(lawyer.id);
  };

  const fetchAvailability = async () => {
    if (!lawyerId || !selectedDate) return;

    const dateStr = format(selectedDate, "yyyy-MM-dd");
    const { data, error } = await supabase
      .from("lawyer_availability")
      .select("*")
      .eq("lawyer_id", lawyerId)
      .eq("date", dateStr)
      .order("start_time");

    if (error) {
      console.error("Error fetching availability:", error);
      return;
    }

    setAvailabilityData({
      [dateStr]: data || [],
    });
  };

  const handleAddSlot = async () => {
    if (!lawyerId || !selectedDate) return;

    const dateStr = format(selectedDate, "yyyy-MM-dd");
    const { error } = await supabase.from("lawyer_availability").insert({
      lawyer_id: lawyerId,
      date: dateStr,
      ...newSlot,
    });

    if (error) {
      console.error("Error adding slot:", error);
      toast.error("Müsaitlik eklenirken hata oluştu");
      return;
    }

    toast.success("Müsaitlik eklendi");
    setIsAddDialogOpen(false);
    setNewSlot({ start_time: "09:00", end_time: "10:00", is_available: true });
    fetchAvailability();
  };

  const handleUpdateSlot = async () => {
    if (!editingSlot?.id) return;

    const { error } = await supabase
      .from("lawyer_availability")
      .update({
        start_time: editingSlot.start_time,
        end_time: editingSlot.end_time,
        is_available: editingSlot.is_available,
      })
      .eq("id", editingSlot.id);

    if (error) {
      console.error("Error updating slot:", error);
      toast.error("Güncelleme sırasında hata oluştu");
      return;
    }

    toast.success("Müsaitlik güncellendi");
    setIsEditDialogOpen(false);
    setEditingSlot(null);
    fetchAvailability();
  };

  const handleDeleteSlot = async (id: string) => {
    const { error } = await supabase
      .from("lawyer_availability")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error deleting slot:", error);
      toast.error("Silme sırasında hata oluştu");
      return;
    }

    toast.success("Müsaitlik silindi");
    fetchAvailability();
  };

  const generateWeeklyTemplate = async () => {
    if (!lawyerId) return;

    const startDate = new Date();
    const promises = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      const dateStr = format(date, "yyyy-MM-dd");

      // Skip weekends
      if (date.getDay() === 0 || date.getDay() === 6) continue;

      // Create morning and afternoon slots
      const slots = [
        { start_time: "09:00", end_time: "12:00", is_available: true },
        { start_time: "13:00", end_time: "17:00", is_available: true },
      ];

      for (const slot of slots) {
        promises.push(
          supabase.from("lawyer_availability").insert({
            lawyer_id: lawyerId,
            date: dateStr,
            ...slot,
          })
        );
      }
    }

    try {
      await Promise.all(promises);
      toast.success("Haftalık şablon oluşturuldu");
      fetchAvailability();
    } catch (error: any) {
      console.error("Error generating template:", error);
      toast.error("Şablon oluşturulurken hata oluştu");
    }
  };

  const handleBulkAdd = async () => {
    if (!lawyerId || !selectedDate) return;

    try {
      const promises = [];
      const startHour = parseInt(bulkStartTime.split(":")[0]);
      const startMinute = parseInt(bulkStartTime.split(":")[1]);
      const endHour = parseInt(bulkEndTime.split(":")[0]);
      const endMinute = parseInt(bulkEndTime.split(":")[1]);

      for (let day = 0; day < bulkDays; day++) {
        const currentDate = addDays(selectedDate, day);
        const dateStr = format(currentDate, "yyyy-MM-dd");

        // Skip weekends if desired
        if (currentDate.getDay() === 0 || currentDate.getDay() === 6) continue;

        let currentHour = startHour;
        let currentMinute = startMinute;

        while (currentHour < endHour || (currentHour === endHour && currentMinute < endMinute)) {
          const slotStart = `${String(currentHour).padStart(2, "0")}:${String(currentMinute).padStart(2, "0")}`;
          
          currentMinute += bulkSlotDuration;
          if (currentMinute >= 60) {
            currentHour += Math.floor(currentMinute / 60);
            currentMinute = currentMinute % 60;
          }

          const slotEnd = `${String(currentHour).padStart(2, "0")}:${String(currentMinute).padStart(2, "0")}`;

          if (currentHour > endHour || (currentHour === endHour && currentMinute > endMinute)) {
            break;
          }

          promises.push(
            supabase.from("lawyer_availability").insert({
              lawyer_id: lawyerId,
              date: dateStr,
              start_time: slotStart,
              end_time: slotEnd,
              is_available: true,
            })
          );
        }
      }

      await Promise.all(promises);
      toast.success("Toplu müsaitlik eklendi");
      setIsBulkAddDialogOpen(false);
      fetchAvailability();
    } catch (error: any) {
      console.error("Error in bulk add:", error);
      toast.error("Toplu ekleme sırasında hata oluştu");
    }
  };

  const dateStr = selectedDate ? format(selectedDate, "yyyy-MM-dd") : "";
  const slots = availabilityData[dateStr] || [];

  return (
    <Card className="p-6">
      <h2 className="text-2xl font-bold mb-6">Müsaitlik Yönetimi</h2>
      
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold mb-3">Tarih Seçin</h3>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            locale={tr}
            className="border rounded-lg"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">
              {selectedDate ? format(selectedDate, "dd MMMM yyyy", { locale: tr }) : "Tarih seçin"}
            </h3>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Ekle
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Yeni Müsaitlik</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Başlangıç Saati</Label>
                    <Input
                      type="time"
                      value={newSlot.start_time}
                      onChange={(e) => setNewSlot({ ...newSlot, start_time: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Bitiş Saati</Label>
                    <Input
                      type="time"
                      value={newSlot.end_time}
                      onChange={(e) => setNewSlot({ ...newSlot, end_time: e.target.value })}
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={newSlot.is_available}
                      onCheckedChange={(checked) => setNewSlot({ ...newSlot, is_available: checked })}
                    />
                    <Label>Müsait</Label>
                  </div>
                  <Button onClick={handleAddSlot} className="w-full">
                    Ekle
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-2 mb-4">
            {slots.length === 0 ? (
              <p className="text-muted-foreground text-sm">Bu tarih için müsaitlik yok</p>
            ) : (
              slots.map((slot) => (
                <div key={slot.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <span>
                    {slot.start_time} - {slot.end_time}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingSlot(slot);
                        setIsEditDialogOpen(true);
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
              ))
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button onClick={generateWeeklyTemplate} variant="outline">
              <CalendarIcon className="mr-2 h-4 w-4" />
              Haftalık Şablon
            </Button>
            <Dialog open={isBulkAddDialogOpen} onOpenChange={setIsBulkAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Copy className="mr-2 h-4 w-4" />
                  Toplu Ekle
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Toplu Müsaitlik Ekle</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Gün Sayısı</Label>
                    <Select
                      value={bulkDays.toString()}
                      onValueChange={(v) => setBulkDays(parseInt(v))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7">7 gün</SelectItem>
                        <SelectItem value="14">14 gün</SelectItem>
                        <SelectItem value="30">30 gün</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Başlangıç Saati</Label>
                    <Input
                      type="time"
                      value={bulkStartTime}
                      onChange={(e) => setBulkStartTime(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Bitiş Saati</Label>
                    <Input
                      type="time"
                      value={bulkEndTime}
                      onChange={(e) => setBulkEndTime(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Slot Süresi (dakika)</Label>
                    <Select
                      value={bulkSlotDuration.toString()}
                      onValueChange={(v) => setBulkSlotDuration(parseInt(v))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="30">30 dakika</SelectItem>
                        <SelectItem value="60">60 dakika</SelectItem>
                        <SelectItem value="90">90 dakika</SelectItem>
                        <SelectItem value="120">120 dakika</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleBulkAdd} className="w-full">
                    Toplu Ekle
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Müsaitlik Düzenle</DialogTitle>
          </DialogHeader>
          {editingSlot && (
            <div className="space-y-4">
              <div>
                <Label>Başlangıç Saati</Label>
                <Input
                  type="time"
                  value={editingSlot.start_time}
                  onChange={(e) => setEditingSlot({ ...editingSlot, start_time: e.target.value })}
                />
              </div>
              <div>
                <Label>Bitiş Saati</Label>
                <Input
                  type="time"
                  value={editingSlot.end_time}
                  onChange={(e) => setEditingSlot({ ...editingSlot, end_time: e.target.value })}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={editingSlot.is_available}
                  onCheckedChange={(checked) => setEditingSlot({ ...editingSlot, is_available: checked })}
                />
                <Label>Müsait</Label>
              </div>
              <Button onClick={handleUpdateSlot} className="w-full">
                Güncelle
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
};
