import React, { useState, useEffect, useMemo } from "react";
import { useCaseRealtime } from "@/hooks/useCaseRealtime";
import { supabase } from "@/integrations/supabase/client";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Trash2, Edit, Calendar as CalendarIcon, Copy, Clock, CheckCircle, XCircle, Power } from "lucide-react";
import { format, addDays } from "date-fns";
import { tr } from "date-fns/locale";
import { useAuth } from "@/contexts/AuthContext";
import { Checkbox } from "@/components/ui/checkbox";

interface TimeSlot {
  id?: string;
  start_time: string;
  end_time: string;
  is_available: boolean;
}

interface LawyerStatus {
  is_active: boolean;
  status: string;
}

export const LawyerAvailabilityManager = ({ isDemo }: { isDemo?: boolean } = {}) => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [availabilityData, setAvailabilityData] = useState<{ [key: string]: TimeSlot[] }>({});
  const [lawyerId, setLawyerId] = useState<string | null>(null);
  const [lawyerStatus, setLawyerStatus] = useState<LawyerStatus>({ is_active: true, status: 'available' });
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isBulkAddDialogOpen, setIsBulkAddDialogOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<TimeSlot | null>(null);
  const [newSlot, setNewSlot] = useState<TimeSlot>({
    start_time: "09:00",
    end_time: "10:00",
    is_available: true,
  });
  
  // Bulk add settings
  const [bulkDays, setBulkDays] = useState<number>(7);
  const [bulkStartTime, setBulkStartTime] = useState("09:00");
  const [bulkEndTime, setBulkEndTime] = useState("18:00");
  const [bulkSlotDuration, setBulkSlotDuration] = useState(60);
  const [bulkDayType, setBulkDayType] = useState<"all" | "weekdays" | "weekends">("weekdays");
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 2, 3, 4, 5]); // Mon-Fri by default

  const dayLabels = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

  useEffect(() => {
    if (isDemo) {
      const dateStr = selectedDate ? format(selectedDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd");
      setAvailabilityData({
        [dateStr]: [
          { id: "demo-slot-1", start_time: "09:00", end_time: "12:00", is_available: true },
          { id: "demo-slot-2", start_time: "14:00", end_time: "18:00", is_available: true },
        ],
      });
      setLawyerStatus({ is_active: true, status: "available" });
      return;
    }
    getCurrentLawyer();
  }, [user, isDemo, selectedDate]);

  useEffect(() => {
    if (!isDemo && selectedDate && lawyerId) {
      fetchAvailability();
    }
  }, [selectedDate, lawyerId]);

  const getCurrentLawyer = async () => {
    if (!user) return;

    const { data: lawyer, error } = await supabase
      .from("lawyers")
      .select("id, is_active, status")
      .eq("user_id", user.id)
      .single();

    if (lawyer) {
      setLawyerId(lawyer.id);
      setLawyerStatus({ 
        is_active: lawyer.is_active ?? true, 
        status: lawyer.status ?? 'available' 
      });
    }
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

  // Realtime: lawyer_availability changes
  useCaseRealtime({
    table: "lawyer_availability",
    filter: lawyerId ? `lawyer_id=eq.${lawyerId}` : undefined,
    onChange: fetchAvailability,
    enabled: !!lawyerId,
  });

  const handleToggleAvailability = async () => {
    if (!lawyerId) return;

    const newStatus = lawyerStatus.is_active ? 'busy' : 'available';
    const newIsActive = !lawyerStatus.is_active;

    const { error } = await supabase
      .from("lawyers")
      .update({ is_active: newIsActive, status: newStatus })
      .eq("id", lawyerId);

    if (error) {
      console.error("Error updating status:", error);
      toast.error("Durum güncellenirken hata oluştu");
      return;
    }

    setLawyerStatus({ is_active: newIsActive, status: newStatus });
    toast.success(newIsActive ? "Müsaitlik açıldı - Yeni dava alabilirsiniz" : "Müsaitlik kapatıldı - Yeni dava almıyorsunuz");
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
        const dayOfWeek = currentDate.getDay();

        // Check if this day should be included based on selection
        if (!selectedDays.includes(dayOfWeek)) continue;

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

  const handleDayTypeChange = (type: "all" | "weekdays" | "weekends") => {
    setBulkDayType(type);
    switch (type) {
      case "all":
        setSelectedDays([0, 1, 2, 3, 4, 5, 6]);
        break;
      case "weekdays":
        setSelectedDays([1, 2, 3, 4, 5]);
        break;
      case "weekends":
        setSelectedDays([0, 6]);
        break;
    }
  };

  const toggleDay = (day: number) => {
    setSelectedDays(prev => 
      prev.includes(day) 
        ? prev.filter(d => d !== day)
        : [...prev, day]
    );
    setBulkDayType("all"); // Reset to custom when manually toggling
  };

  const dateStr = selectedDate ? format(selectedDate, "yyyy-MM-dd") : "";
  const rawSlots = availabilityData[dateStr] || [];

  // Ardışık zaman dilimlerini birleştirme fonksiyonu
  interface MergedSlot {
    start_time: string;
    end_time: string;
    is_available: boolean;
    ids: string[]; // Birleştirilen slotların ID'leri
    slot_count: number;
  }

  const mergedSlots: MergedSlot[] = React.useMemo(() => {
    if (rawSlots.length === 0) return [];
    
    // Slotları başlangıç saatine göre sırala
    const sortedSlots = [...rawSlots].sort((a, b) => 
      a.start_time.localeCompare(b.start_time)
    );
    
    const merged: MergedSlot[] = [];
    let current: MergedSlot | null = null;
    
    for (const slot of sortedSlots) {
      if (!current) {
        current = {
          start_time: slot.start_time,
          end_time: slot.end_time,
          is_available: slot.is_available,
          ids: slot.id ? [slot.id] : [],
          slot_count: 1
        };
      } else if (
        current.end_time === slot.start_time && 
        current.is_available === slot.is_available
      ) {
        // Ardışık slot - birleştir
        current.end_time = slot.end_time;
        if (slot.id) current.ids.push(slot.id);
        current.slot_count++;
      } else {
        // Ardışık değil - mevcut olanı kaydet, yenisini başlat
        merged.push(current);
        current = {
          start_time: slot.start_time,
          end_time: slot.end_time,
          is_available: slot.is_available,
          ids: slot.id ? [slot.id] : [],
          slot_count: 1
        };
      }
    }
    
    if (current) merged.push(current);
    return merged;
  }, [rawSlots]);

  // Birleştirilmiş slotları düzenlemek için tüm alt slotları aç
  const handleEditMergedSlot = (merged: MergedSlot) => {
    // İlk slotu bul ve düzenleme moduna al
    const firstSlot = rawSlots.find(s => s.id === merged.ids[0]);
    if (firstSlot) {
      setEditingSlot({
        id: merged.ids[0],
        start_time: merged.start_time,
        end_time: merged.end_time,
        is_available: merged.is_available
      });
      setIsEditDialogOpen(true);
    }
  };

  // Birleştirilmiş slottaki tüm slotları sil
  const handleDeleteMergedSlot = async (merged: MergedSlot) => {
    try {
      for (const id of merged.ids) {
        await supabase
          .from("lawyer_availability")
          .delete()
          .eq("id", id);
      }
      toast.success(`${merged.slot_count} zaman dilimi silindi`);
      fetchAvailability();
    } catch (error) {
      console.error("Error deleting slots:", error);
      toast.error("Silme sırasında hata oluştu");
    }
  };

  return (
    <div className="space-y-4">
      {/* Status Toggle Card */}
      <Card>
        <CardHeader className="p-4 sm:p-6 pb-2 sm:pb-3">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Power className="h-4 w-4 sm:h-5 sm:w-5" />
            Müsaitlik Durumu
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Yeni dava ve randevu almak için müsaitliğinizi kontrol edin
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 sm:p-4 border rounded-lg">
            <div className="flex items-center gap-3 min-w-0">
              <div className={`p-2 sm:p-3 rounded-full flex-shrink-0 ${lawyerStatus.is_active ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                {lawyerStatus.is_active ? (
                  <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 text-green-600 dark:text-green-400" />
                ) : (
                  <XCircle className="h-5 w-5 sm:h-6 sm:w-6 text-red-600 dark:text-red-400" />
                )}
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-sm sm:text-base">
                  {lawyerStatus.is_active ? "Müsait" : "Müsait Değil"}
                </h3>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {lawyerStatus.is_active
                    ? "Profiliniz arama sonuçlarında görünür."
                    : "Profiliniz arama sonuçlarında görünmüyor."
                  }
                </p>
              </div>
            </div>
            <Button
              onClick={handleToggleAvailability}
              variant={lawyerStatus.is_active ? "outline" : "default"}
              size="sm"
              className="w-full sm:w-auto"
            >
              {lawyerStatus.is_active ? "Kapat" : "Aç"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Availability Management Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Müsaitlik Zamanları
          </CardTitle>
          <CardDescription>
            Randevu için müsait olduğunuz gün ve saatleri belirleyin
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold mb-3">Tarih Seçin</h3>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                locale={tr}
                className="border rounded-lg pointer-events-auto"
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
                      <DialogDescription>Seçili tarih için yeni bir müsaitlik saati ekleyin</DialogDescription>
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

              <div className="space-y-2 mb-4 max-h-[300px] overflow-y-auto">
                {mergedSlots.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Clock className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>Bu tarih için müsaitlik yok</p>
                    <p className="text-sm mt-1">Müsaitlik eklemek için yukarıdaki "Ekle" butonunu kullanın</p>
                  </div>
                ) : (
                  mergedSlots.map((merged, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <Badge variant={merged.is_available ? "default" : "secondary"}>
                          {merged.is_available ? "Müsait" : "Dolu"}
                        </Badge>
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {merged.start_time} - {merged.end_time}
                          </span>
                          {merged.slot_count > 1 && (
                            <span className="text-xs text-muted-foreground">
                              ({merged.slot_count} zaman dilimi birleştirildi)
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditMergedSlot(merged)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDeleteMergedSlot(merged)}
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
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Toplu Müsaitlik Ekle</DialogTitle>
                      <DialogDescription>Birden fazla gün için müsaitlik saatleri ekleyin</DialogDescription>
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
                            <SelectItem value="7">7 gün (1 hafta)</SelectItem>
                            <SelectItem value="14">14 gün (2 hafta)</SelectItem>
                            <SelectItem value="30">30 gün (1 ay)</SelectItem>
                            <SelectItem value="60">60 gün (2 ay)</SelectItem>
                            <SelectItem value="90">90 gün (3 ay)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label>Gün Tipi</Label>
                        <Select
                          value={bulkDayType}
                          onValueChange={(v) => handleDayTypeChange(v as "all" | "weekdays" | "weekends")}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="weekdays">Hafta İçi (Pzt-Cum)</SelectItem>
                            <SelectItem value="weekends">Hafta Sonu (Cmt-Paz)</SelectItem>
                            <SelectItem value="all">Tüm Günler</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label className="mb-2 block">Günleri Seçin</Label>
                        <div className="flex gap-2 flex-wrap">
                          {dayLabels.map((label, index) => (
                            <Button
                              key={index}
                              type="button"
                              size="sm"
                              variant={selectedDays.includes(index) ? "default" : "outline"}
                              onClick={() => toggleDay(index)}
                              className="w-12"
                            >
                              {label}
                            </Button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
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
                      </div>

                      <div>
                        <Label>Slot Süresi</Label>
                        <Select
                          value={bulkSlotDuration.toString()}
                          onValueChange={(v) => setBulkSlotDuration(parseInt(v))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="30">30 dakika</SelectItem>
                            <SelectItem value="45">45 dakika</SelectItem>
                            <SelectItem value="60">60 dakika (1 saat)</SelectItem>
                            <SelectItem value="90">90 dakika</SelectItem>
                            <SelectItem value="120">120 dakika (2 saat)</SelectItem>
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
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Müsaitlik Düzenle</DialogTitle>
            <DialogDescription>Seçili müsaitlik saatini düzenleyin</DialogDescription>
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
    </div>
  );
};
