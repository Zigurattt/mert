import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MessageSquare, CreditCard, Upload, BellRing } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import QuickStatusReportModal from "./QuickStatusReportModal";
import QuickPaymentLinkModal from "./QuickPaymentLinkModal";
import QuickDocumentDropzone from "./QuickDocumentDropzone";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Props {
  clientId: string;
  lawyerId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string | null;
  caseFiles: { id: string; title: string }[];
  steps: any[];
  hasOverdue: boolean;
  hasPaymentPlan?: boolean;
  pendingInstallmentsCount?: number;
  onUploaded?: () => void;
  isDemo?: boolean;
}

export const QuickActionBar = ({
  clientId,
  lawyerId,
  clientName,
  clientEmail,
  clientPhone,
  caseFiles,
  steps,
  hasOverdue,
  hasPaymentPlan = false,
  pendingInstallmentsCount = 0,
  onUploaded,
  isDemo,
}: Props) => {
  const [statusOpen, setStatusOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [docOpen, setDocOpen] = useState(false);
  const [reminding, setReminding] = useState(false);
  const [notifyingPlan, setNotifyingPlan] = useState(false);

  const remind = async () => {
    setReminding(true);
    try {
      const phoneDigits = (clientPhone || "").replace(/\D/g, "");
      const text = `Sayın ${clientName.split(" ")[0]},\n\nNazik bir hatırlatma — vadesi geçmiş bir taksit ödemeniz görünüyor. Uygun olduğunuzda tamamlamanız mümkün mü?\n\nTeşekkür ederim.`;
      if (!isDemo) {
        await supabase.from("lawyer_client_quick_messages" as any).insert({
          lawyer_id: lawyerId,
          client_id: clientId,
          channel: phoneDigits ? "whatsapp" : "email",
          message_type: "payment_reminder",
          body: text,
          metadata: {},
        });
      }
      if (phoneDigits) {
        window.open(`https://wa.me/${phoneDigits}?text=${encodeURIComponent(text)}`, "_blank");
        toast.success("WhatsApp hatırlatması açıldı");
      } else if (clientEmail) {
        if (isDemo) {
          toast.success("Demo: hatırlatma e-postası gönderildi");
        } else {
          const { error } = await supabase.functions.invoke("send-email-notification", {
            body: {
              to: clientEmail,
              subject: "Nazik Hatırlatma — Ödeme",
              html: text.split("\n").map((l) => `<p>${l || "&nbsp;"}</p>`).join(""),
            },
          });
          if (error) throw error;
          toast.success("E-posta hatırlatması gönderildi");
        }
      }
    } catch (e: any) {
      toast.error("Hatırlatma gönderilemedi: " + (e?.message || ""));
    } finally {
      setReminding(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-2 flex-wrap p-2.5 rounded-lg border border-primary/20 bg-gradient-to-r from-primary/5 via-card to-card">
        <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground px-1">
          Hızlı Aksiyon
        </span>
        <Button size="sm" variant="default" onClick={() => setStatusOpen(true)} className="gap-1.5">
          <MessageSquare className="w-3.5 h-3.5" /> Durum Raporu
        </Button>
        <Button size="sm" variant="outline" onClick={notifyPaymentPlan} disabled={notifyingPlan} className="gap-1.5">
          <CreditCard className="w-3.5 h-3.5" /> {notifyingPlan ? "Bildiriliyor…" : "Ödeme Bildirimi"}
        </Button>
        <Button size="sm" variant="outline" onClick={() => setDocOpen(true)} className="gap-1.5">
          <Upload className="w-3.5 h-3.5" /> UYAP Belgesi
        </Button>
        {hasOverdue && (
          <Button
            size="sm"
            variant="outline"
            onClick={remind}
            disabled={reminding}
            className="gap-1.5 border-destructive/40 text-destructive hover:bg-destructive/10 animate-pulse"
          >
            <BellRing className="w-3.5 h-3.5" /> Nazikçe Hatırlat
            <Badge variant="destructive" className="text-[9px] py-0 px-1 ml-0.5">
              gecikmiş
            </Badge>
          </Button>
        )}
      </div>

      <QuickStatusReportModal
        open={statusOpen}
        onClose={() => setStatusOpen(false)}
        clientName={clientName}
        clientEmail={clientEmail}
        clientPhone={clientPhone}
        lawyerId={lawyerId}
        clientId={clientId}
        caseFileTitle={caseFiles[0]?.title}
        steps={steps}
        isDemo={isDemo}
      />
      <QuickPaymentLinkModal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        clientName={clientName}
        clientEmail={clientEmail}
        clientPhone={clientPhone}
        lawyerId={lawyerId}
        clientId={clientId}
        isDemo={isDemo}
      />
      <QuickDocumentDropzone
        open={docOpen}
        onClose={() => setDocOpen(false)}
        caseFiles={caseFiles}
        isDemo={isDemo}
        onUploaded={onUploaded}
      />
    </>
  );
};

export default QuickActionBar;
