import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Gavel, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Hearing {
  id?: string;
  hearing_date: string;
  court_name?: string | null;
  hearing_type?: string | null;
  notes?: string | null;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  clientId: string;
  lawyerId: string;
  initial?: Hearing | null;
  isDemo?: boolean;
}

const HEARING_TYPES = [
  { value: "durusma", label: "Duruşma" },
  { value: "kesif", label: "Keşif" },
  { value: "mutalaa", label: "Mütalaa" },
  { value: "tahkikat", label: "Tahkikat" },
  { value: "diger", label: "Diğer" },
];

export const HearingDateModal = ({
  open,
  onClose,
  onSaved,
  clientId,
  lawyerId,
  initial,
  isDemo,
}: Props) => {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [court, setCourt] = useState("");
  const [type, setType] = useState("durusma");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initial?.hearing_date) {
      const d = new Date(initial.hearing_date);
      setDate(d.toISOString().split("T")[0]);
      setTime(d.toTimeString().slice(0, 5));
      setCourt(initial.court_name || "");
      setType(initial.hearing_type || "durusma");
      setNotes(initial.notes || "");
    } else {
      setDate("");
      setTime("10:00");
      setCourt("");
      setType("durusma");
      setNotes("");
    }
  }, [initial, open]);

  const save = async () => {
    if (!date) {
      toast.error("Tarih zorunludur");
      return;
    }
    if (isDemo) {
      toast.info("Demo modunda kaydedilemez");
      onClose();
      return;
    }
    setSaving(true);
    try {
      const hearingDate = new Date(`${date}T${time}:00`).toISOString();
      const payload = {
        client_id: clientId,
        lawyer_id: lawyerId,
        hearing_date: hearingDate,
        court_name: court || null,
        hearing_type: type,
        notes: notes || null,
      };

      if (initial?.id) {
        const { error } = await supabase
          .from("client_hearings" as any)
          .update(payload)
          .eq("id", initial.id);
        if (error) throw error;
        toast.success("Duruşma güncellendi");
      } else {
        const { error } = await supabase
          .from("client_hearings" as any)
          .insert(payload);
        if (error) throw error;
        toast.success("Duruşma eklendi");
      }
      onSaved();
      onClose();
    } catch (e: any) {
      toast.error("Kaydedilemedi: " + (e?.message || ""));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gavel className="w-4 h-4 text-primary" />
            {initial?.id ? "Duruşma Düzenle" : "Yeni Duruşma Ekle"}
          </DialogTitle>
          <DialogDescription>
            Müvekkil için duruşma, keşif veya mütalaa tarihi kaydedin.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="hd-date">Tarih *</Label>
              <Input
                id="hd-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="hd-time">Saat</Label>
              <Input
                id="hd-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>

          <div>
            <Label>Tür</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {HEARING_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="hd-court">Mahkeme / Yer</Label>
            <Input
              id="hd-court"
              placeholder="Örn: İstanbul 5. Asliye Hukuk Mahkemesi"
              value={court}
              onChange={(e) => setCourt(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="hd-notes">Notlar</Label>
            <Textarea
              id="hd-notes"
              rows={3}
              placeholder="Hatırlatma, hazırlık notları, salon bilgisi…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            İptal
          </Button>
          <Button onClick={save} disabled={saving || !date}>
            <Save className="w-4 h-4 mr-1.5" />
            {saving ? "Kaydediliyor…" : "Kaydet"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default HearingDateModal;
