import { useState } from "react";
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
import { CreditCard, Copy, MessageSquare, Mail, Smartphone, Link2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onClose: () => void;
  clientName: string;
  clientEmail: string;
  clientPhone: string | null;
  lawyerId: string;
  clientId: string;
  isDemo?: boolean;
}

export const QuickPaymentLinkModal = ({
  open,
  onClose,
  clientName,
  clientEmail,
  clientPhone,
  lawyerId,
  clientId,
  isDemo,
}: Props) => {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("Hukuki danışmanlık ücreti");
  const [generatedLink, setGeneratedLink] = useState("");
  const [generating, setGenerating] = useState(false);

  const reset = () => {
    setAmount("");
    setDescription("Hukuki danışmanlık ücreti");
    setGeneratedLink("");
  };

  const generate = async () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) {
      toast.error("Geçerli bir tutar girin");
      return;
    }
    setGenerating(true);
    try {
      if (isDemo) {
        await new Promise((r) => setTimeout(r, 600));
        const fake = `${window.location.origin}/payment-success?demo=1&amount=${amt}`;
        setGeneratedLink(fake);
        toast.success("Demo ödeme linki oluşturuldu");
      } else {
        // Log intent — actual checkout init requires appointment context;
        // for quick links we generate a hosted notification e-mail via send-email-notification.
        const link = `${window.location.origin}/?quick_pay=1&amount=${encodeURIComponent(
          String(amt),
        )}&desc=${encodeURIComponent(description)}&lawyer=${lawyerId}&client=${clientId}`;
        setGeneratedLink(link);
        await supabase.from("lawyer_client_quick_messages" as any).insert({
          lawyer_id: lawyerId,
          client_id: clientId,
          channel: "copy",
          message_type: "payment_link",
          subject: "Hızlı Ödeme Linki",
          body: link,
          metadata: { amount: amt, description },
        });
        toast.success("Ödeme linki hazır");
      }
    } catch (e: any) {
      toast.error("Link oluşturulamadı: " + (e?.message || ""));
    } finally {
      setGenerating(false);
    }
  };

  const phoneDigits = (clientPhone || "").replace(/\D/g, "");
  const sharedText = `Sayın ${clientName.split(" ")[0]}, ${description} için ödeme linkiniz:\n${generatedLink}\nTutar: ${amount} ₺`;

  const sendVia = async (channel: "whatsapp" | "sms" | "email" | "copy") => {
    if (channel === "whatsapp") {
      if (!phoneDigits) return toast.error("Telefon numarası yok");
      window.open(`https://wa.me/${phoneDigits}?text=${encodeURIComponent(sharedText)}`, "_blank");
    } else if (channel === "sms") {
      if (!phoneDigits) return toast.error("Telefon numarası yok");
      window.location.href = `sms:${clientPhone}?body=${encodeURIComponent(sharedText)}`;
    } else if (channel === "email") {
      if (isDemo) {
        toast.success("Demo: e-posta gönderildi");
      } else {
        const { error } = await supabase.functions.invoke("send-email-notification", {
          body: {
            to: clientEmail,
            subject: `Ödeme Linki — ${description}`,
            html: `<p>Sayın ${clientName},</p><p>${description} için ödeme linkiniz:</p>
              <p><a href="${generatedLink}">${generatedLink}</a></p>
              <p>Tutar: <strong>${amount} ₺</strong></p>`,
          },
        });
        if (error) toast.error("E-posta gönderilemedi");
        else toast.success("E-posta gönderildi");
      }
    } else if (channel === "copy") {
      await navigator.clipboard.writeText(generatedLink);
      toast.success("Link panoya kopyalandı");
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) {
          onClose();
          setTimeout(reset, 200);
        }
      }}
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-primary" /> Hızlı Ödeme Linki
          </DialogTitle>
          <DialogDescription>
            Müvekkille konuşurken anında ödeme bağlantısı üretin ve gönderin.
          </DialogDescription>
        </DialogHeader>

        {!generatedLink ? (
          <div className="space-y-3">
            <div>
              <Label htmlFor="qp-amount">Tutar (₺) *</Label>
              <Input
                id="qp-amount"
                type="number"
                min="1"
                inputMode="decimal"
                placeholder="3000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                autoFocus
              />
            </div>
            <div>
              <Label htmlFor="qp-desc">Açıklama</Label>
              <Textarea
                id="qp-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-md border border-primary/30 bg-primary/5 p-3 text-xs">
              <div className="flex items-center gap-1.5 text-primary font-medium mb-1">
                <Link2 className="w-3.5 h-3.5" /> Ödeme Bağlantısı Hazır
              </div>
              <p className="font-mono text-[11px] break-all text-foreground">{generatedLink}</p>
              <p className="text-muted-foreground mt-1">
                {amount} ₺ · {description}
              </p>
            </div>
            <div className="grid grid-cols-4 gap-2">
              <Button variant="outline" size="sm" onClick={() => sendVia("whatsapp")} disabled={!phoneDigits}>
                <MessageSquare className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => sendVia("sms")} disabled={!phoneDigits}>
                <Smartphone className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => sendVia("email")}>
                <Mail className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => sendVia("copy")}>
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Kapat
          </Button>
          {!generatedLink && (
            <Button onClick={generate} disabled={generating || !amount}>
              {generating ? "Oluşturuluyor…" : "Link Oluştur"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default QuickPaymentLinkModal;
