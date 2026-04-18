import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MessageSquare, Mail, Smartphone, Send, Copy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Step {
  id: string;
  case_file_id: string;
  title: string;
  step_order: number;
  is_completed: boolean | null;
  completed_at: string | null;
}

interface Props {
  open: boolean;
  onClose: () => void;
  clientName: string;
  clientEmail: string;
  clientPhone: string | null;
  lawyerId: string;
  clientId: string;
  caseFileTitle?: string;
  steps: Step[];
  isDemo?: boolean;
}

type Channel = "whatsapp" | "sms" | "email" | "copy";

export const QuickStatusReportModal = ({
  open,
  onClose,
  clientName,
  clientEmail,
  clientPhone,
  lawyerId,
  clientId,
  caseFileTitle,
  steps,
  isDemo,
}: Props) => {
  const [channel, setChannel] = useState<Channel>(clientPhone ? "whatsapp" : "email");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const currentStage = useMemo(() => {
    if (!steps.length) return "ön hazırlık";
    const lastCompleted = [...steps]
      .filter((s) => s.is_completed)
      .sort((a, b) => b.step_order - a.step_order)[0];
    const nextStep = steps
      .sort((a, b) => a.step_order - b.step_order)
      .find((s) => !s.is_completed);
    if (nextStep) return nextStep.title;
    if (lastCompleted) return lastCompleted.title;
    return "ön hazırlık";
  }, [steps]);

  useEffect(() => {
    if (!open) return;
    const dosya = caseFileTitle ? `"${caseFileTitle}" dosyanız` : "davanız";
    setMessage(
      `Sayın ${clientName.split(" ")[0]},\n\n${dosya} şu anda "${currentStage}" aşamasındadır. Süreç planlandığı şekilde ilerlemektedir. Yeni bir gelişme olduğunda sizi haberdar edeceğim.\n\nİyi günler dilerim.`,
    );
  }, [open, clientName, caseFileTitle, currentStage]);

  const phoneDigits = (clientPhone || "").replace(/\D/g, "");

  const send = async () => {
    if (!message.trim()) {
      toast.error("Mesaj boş olamaz");
      return;
    }
    setSending(true);
    try {
      // Log message (skip in demo)
      if (!isDemo) {
        await supabase.from("lawyer_client_quick_messages" as any).insert({
          lawyer_id: lawyerId,
          client_id: clientId,
          channel,
          message_type: "status_report",
          subject: "Dava Durum Raporu",
          body: message,
          metadata: { stage: currentStage, case: caseFileTitle || null },
        });
      }

      if (channel === "whatsapp") {
        if (!phoneDigits) {
          toast.error("Müvekkilin telefon numarası yok");
          return;
        }
        window.open(
          `https://wa.me/${phoneDigits}?text=${encodeURIComponent(message)}`,
          "_blank",
        );
        toast.success("WhatsApp açıldı");
      } else if (channel === "sms") {
        if (!phoneDigits) {
          toast.error("Müvekkilin telefon numarası yok");
          return;
        }
        window.location.href = `sms:${clientPhone}?body=${encodeURIComponent(message)}`;
      } else if (channel === "email") {
        if (isDemo) {
          toast.success("Demo: e-posta gönderildi (simülasyon)");
        } else {
          const { error } = await supabase.functions.invoke("send-email-notification", {
            body: {
              to: clientEmail,
              subject: `Dava Durum Raporu — ${caseFileTitle || "Dosyanız"}`,
              html: `<div style="font-family:system-ui,sans-serif;line-height:1.6;color:#1f2937;">
                ${message.split("\n").map((l) => `<p>${l || "&nbsp;"}</p>`).join("")}
              </div>`,
            },
          });
          if (error) throw error;
          toast.success("E-posta gönderildi");
        }
      } else if (channel === "copy") {
        await navigator.clipboard.writeText(message);
        toast.success("Mesaj panoya kopyalandı");
      }
      onClose();
    } catch (e: any) {
      toast.error("Gönderilemedi: " + (e?.message || ""));
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-primary" /> Durum Raporu Gönder
          </DialogTitle>
          <DialogDescription>
            Aktif aşamadan otomatik üretilmiş hazır şablon — istediğiniz gibi düzenleyin.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <Label className="text-xs">Kanal</Label>
            <div className="grid grid-cols-4 gap-2 mt-1.5">
              <ChanBtn
                active={channel === "whatsapp"}
                disabled={!phoneDigits}
                onClick={() => setChannel("whatsapp")}
                icon={<MessageSquare className="w-4 h-4" />}
                label="WhatsApp"
              />
              <ChanBtn
                active={channel === "sms"}
                disabled={!phoneDigits}
                onClick={() => setChannel("sms")}
                icon={<Smartphone className="w-4 h-4" />}
                label="SMS"
              />
              <ChanBtn
                active={channel === "email"}
                onClick={() => setChannel("email")}
                icon={<Mail className="w-4 h-4" />}
                label="E-posta"
              />
              <ChanBtn
                active={channel === "copy"}
                onClick={() => setChannel("copy")}
                icon={<Copy className="w-4 h-4" />}
                label="Kopyala"
              />
            </div>
            {!phoneDigits && (
              <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-1">
                Telefon yok — WhatsApp/SMS devre dışı
              </p>
            )}
          </div>
          <div>
            <Label className="text-xs">Mesaj</Label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={7}
              className="text-sm mt-1.5 font-[450]"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={sending}>
            İptal
          </Button>
          <Button onClick={send} disabled={sending}>
            <Send className="w-4 h-4 mr-1.5" />
            {sending ? "Gönderiliyor…" : "Gönder"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const ChanBtn = ({
  active,
  disabled,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    className={`flex flex-col items-center gap-1 py-2 rounded-md border text-[11px] font-medium transition-all ${
      active
        ? "border-primary bg-primary/10 text-primary"
        : "border-border text-muted-foreground hover:border-primary/40"
    } disabled:opacity-40 disabled:cursor-not-allowed`}
  >
    {icon}
    {label}
  </button>
);

export default QuickStatusReportModal;
