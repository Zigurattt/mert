import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  MessageCircle,
  CheckCircle,
  XCircle,
  Edit3,
  User,
  Scale,
  AlertTriangle,
  Clock,
  Send,
} from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

interface Negotiation {
  id: string;
  sender_type: "lawyer" | "client";
  message: string;
  action_type: "note" | "approve" | "reject" | "revision_request";
  created_at: string;
}

interface PaymentPlanNegotiationProps {
  isOpen: boolean;
  onClose: () => void;
  appointmentId: string;
  paymentPlanId: string;
  userType: "lawyer" | "client";
  otherPartyName: string;
  onStatusChange: () => void;
}

const PaymentPlanNegotiation = ({
  isOpen,
  onClose,
  appointmentId,
  paymentPlanId,
  userType,
  otherPartyName,
  onStatusChange,
}: PaymentPlanNegotiationProps) => {
  const { toast } = useToast();
  const [negotiations, setNegotiations] = useState<Negotiation[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [processing, setProcessing] = useState(false);
  
  // Double confirmation dialogs
  const [showApproveConfirm, setShowApproveConfirm] = useState(false);
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);
  const [pendingAction, setPendingAction] = useState<"approve" | "reject" | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchNegotiations();
    }
  }, [isOpen, paymentPlanId]);

  const fetchNegotiations = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("payment_plan_negotiations")
        .select("*")
        .eq("payment_plan_id", paymentPlanId)
        .order("created_at", { ascending: true });

      if (error) throw error;
      setNegotiations((data || []).map(n => ({
        ...n,
        sender_type: n.sender_type as "lawyer" | "client",
        action_type: n.action_type as "note" | "approve" | "reject" | "revision_request",
      })));
    } catch (error) {
      console.error("Error fetching negotiations:", error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (actionType: "note" | "revision_request" = "note") => {
    if (!message.trim()) return;

    setProcessing(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      await supabase.from("payment_plan_negotiations").insert({
        payment_plan_id: paymentPlanId,
        appointment_id: appointmentId,
        sender_type: userType,
        sender_user_id: user?.id,
        message: message.trim(),
        action_type: actionType,
      });

      // If client requests revision, update plan status
      if (userType === "client" && actionType === "revision_request") {
        await supabase
          .from("lawyer_payment_plans")
          .update({ status: "revision_requested" })
          .eq("id", paymentPlanId);

        await supabase
          .from("appointments")
          .update({ workflow_status: "awaiting_payment_plan_revision" })
          .eq("id", appointmentId);

        // Notify lawyer
        const { data: appointment } = await supabase
          .from("appointments")
          .select("lawyer_id, lawyers!inner(user_id)")
          .eq("id", appointmentId)
          .single();

        if (appointment?.lawyers) {
          await supabase.from("notifications").insert({
            user_id: (appointment.lawyers as any).user_id,
            title: "Ödeme Planı Değişiklik Talebi",
            message: `${otherPartyName} ödeme planında değişiklik talep etti.`,
            type: "payment_plan",
            related_id: appointmentId,
            related_type: "appointment",
          });
        }

        toast({
          title: "Değişiklik Talebi Gönderildi",
          description: "Avukatınıza bildirildi.",
        });
      } else if (userType === "lawyer" && actionType === "note") {
        // Lawyer sent update/response - notify client
        const { data: appointment } = await supabase
          .from("appointments")
          .select("client_id, clients!inner(user_id)")
          .eq("id", appointmentId)
          .single();

        if (appointment?.clients) {
          await supabase.from("notifications").insert({
            user_id: (appointment.clients as any).user_id,
            title: "Ödeme Planı Güncellemesi",
            message: `Av. ${otherPartyName} ödeme planı hakkında mesaj gönderdi.`,
            type: "payment_plan",
            related_id: appointmentId,
            related_type: "appointment",
          });
        }

        // Reset plan status if it was in revision
        await supabase
          .from("lawyer_payment_plans")
          .update({ status: "pending" })
          .eq("id", paymentPlanId);

        await supabase
          .from("appointments")
          .update({ workflow_status: "awaiting_payment_plan_acceptance" })
          .eq("id", appointmentId);
      }

      setMessage("");
      fetchNegotiations();
      onStatusChange();
    } catch (error) {
      console.error("Error sending message:", error);
      toast({
        title: "Hata",
        description: "Mesaj gönderilemedi.",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleApprove = () => {
    setPendingAction("approve");
    setShowApproveConfirm(true);
  };

  const handleReject = () => {
    if (!message.trim()) {
      toast({
        title: "Hata",
        description: "Lütfen ret sebebi yazın.",
        variant: "destructive",
      });
      return;
    }
    setPendingAction("reject");
    setShowRejectConfirm(true);
  };

  const confirmApprove = async () => {
    setProcessing(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();

      // Record approval in negotiations
      await supabase.from("payment_plan_negotiations").insert({
        payment_plan_id: paymentPlanId,
        appointment_id: appointmentId,
        sender_type: userType,
        sender_user_id: user?.id,
        message: "Ödeme planını onayladı.",
        action_type: "approve",
      });

      // Update plan status
      await supabase
        .from("lawyer_payment_plans")
        .update({
          status: userType === "client" ? "client_approved" : "lawyer_approved",
          ...(userType === "client" && { client_accepted_at: new Date().toISOString() }),
        })
        .eq("id", paymentPlanId);

      // Check if both parties approved
      const { data: plan } = await supabase
        .from("lawyer_payment_plans")
        .select("status")
        .eq("id", paymentPlanId)
        .single();

      // Move to next workflow stage
      await supabase
        .from("appointments")
        .update({ 
          workflow_status: "awaiting_remaining_payment",
        })
        .eq("id", appointmentId);

      // Notify other party
      const { data: appointment } = await supabase
        .from("appointments")
        .select(`
          lawyer_id, client_id,
          lawyers!inner(user_id),
          clients!inner(user_id)
        `)
        .eq("id", appointmentId)
        .single();

      const recipientUserId = userType === "client" 
        ? (appointment?.lawyers as any)?.user_id 
        : (appointment?.clients as any)?.user_id;

      if (recipientUserId) {
        await supabase.from("notifications").insert({
          user_id: recipientUserId,
          title: "Ödeme Planı Onaylandı ✅",
          message: `${otherPartyName} ödeme planını onayladı.`,
          type: "payment_plan",
          related_id: appointmentId,
          related_type: "appointment",
        });
      }

      toast({
        title: "Onaylandı",
        description: "Ödeme planı onaylandı.",
      });

      setShowApproveConfirm(false);
      onStatusChange();
      onClose();
    } catch (error) {
      console.error("Error approving:", error);
      toast({
        title: "Hata",
        description: "Onay işlemi başarısız.",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const confirmReject = async () => {
    setProcessing(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();

      // Record rejection in negotiations
      await supabase.from("payment_plan_negotiations").insert({
        payment_plan_id: paymentPlanId,
        appointment_id: appointmentId,
        sender_type: userType,
        sender_user_id: user?.id,
        message: message.trim(),
        action_type: "reject",
      });

      // Update plan status
      await supabase
        .from("lawyer_payment_plans")
        .update({ status: "rejected" })
        .eq("id", paymentPlanId);

      // Return to payment plan creation stage
      await supabase
        .from("appointments")
        .update({ workflow_status: "awaiting_payment_plan" })
        .eq("id", appointmentId);

      // Notify other party
      const { data: appointment } = await supabase
        .from("appointments")
        .select(`
          lawyer_id, client_id,
          lawyers!inner(user_id),
          clients!inner(user_id)
        `)
        .eq("id", appointmentId)
        .single();

      const recipientUserId = userType === "client" 
        ? (appointment?.lawyers as any)?.user_id 
        : (appointment?.clients as any)?.user_id;

      if (recipientUserId) {
        await supabase.from("notifications").insert({
          user_id: recipientUserId,
          title: "Ödeme Planı Reddedildi ❌",
          message: `${otherPartyName} ödeme planını reddetti. Lütfen notları inceleyin.`,
          type: "payment_plan",
          related_id: appointmentId,
          related_type: "appointment",
        });
      }

      toast({
        title: "Reddedildi",
        description: "Ödeme planı reddedildi. Karşı taraf bilgilendirildi.",
      });

      setShowRejectConfirm(false);
      setMessage("");
      onStatusChange();
      onClose();
    } catch (error) {
      console.error("Error rejecting:", error);
      toast({
        title: "Hata",
        description: "Ret işlemi başarısız.",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case "approve":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "reject":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "revision_request":
        return <Edit3 className="h-4 w-4 text-amber-500" />;
      default:
        return <MessageCircle className="h-4 w-4 text-blue-500" />;
    }
  };

  const getActionLabel = (actionType: string) => {
    switch (actionType) {
      case "approve":
        return "Onayladı";
      case "reject":
        return "Reddetti";
      case "revision_request":
        return "Değişiklik İstedi";
      default:
        return "Not";
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-lg max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-primary" />
              Ödeme Planı Görüşmesi
            </DialogTitle>
            <DialogDescription>
              {userType === "lawyer" 
                ? `${otherPartyName} ile ödeme planı hakkında iletişim kurun.`
                : `Av. ${otherPartyName} ile ödeme planı hakkında iletişim kurun.`
              }
            </DialogDescription>
          </DialogHeader>

          {/* Negotiation History */}
          <ScrollArea className="h-64 border rounded-lg p-3">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
              </div>
            ) : negotiations.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Henüz mesaj yok.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {negotiations.map((neg) => (
                  <div
                    key={neg.id}
                    className={`p-3 rounded-lg ${
                      neg.sender_type === userType
                        ? "bg-primary/10 ml-6"
                        : "bg-muted/50 mr-6"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {neg.sender_type === "lawyer" ? (
                        <Scale className="h-3 w-3 text-primary" />
                      ) : (
                        <User className="h-3 w-3 text-muted-foreground" />
                      )}
                      <span className="text-xs font-medium">
                        {neg.sender_type === "lawyer" ? "Avukat" : "Müvekkil"}
                      </span>
                      <Badge variant="outline" className="text-xs py-0 h-5">
                        {getActionIcon(neg.action_type)}
                        <span className="ml-1">{getActionLabel(neg.action_type)}</span>
                      </Badge>
                      <span className="text-xs text-muted-foreground ml-auto">
                        {format(new Date(neg.created_at), "dd MMM HH:mm", { locale: tr })}
                      </span>
                    </div>
                    <p className="text-sm">{neg.message}</p>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          {/* Message Input */}
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Mesaj / Not</Label>
              <Textarea
                placeholder={
                  userType === "client"
                    ? "Ödeme planı hakkında sormak veya değişiklik istemek istediğiniz bir şey var mı?"
                    : "Müvekkile not veya açıklama yazın..."
                }
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => sendMessage("note")}
                disabled={processing || !message.trim()}
              >
                <Send className="h-4 w-4 mr-1" />
                Mesaj Gönder
              </Button>

              {userType === "client" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => sendMessage("revision_request")}
                  disabled={processing || !message.trim()}
                  className="text-amber-600 border-amber-300 hover:bg-amber-50"
                >
                  <Edit3 className="h-4 w-4 mr-1" />
                  Değişiklik İste
                </Button>
              )}
            </div>
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2 pt-4 border-t">
            <Button variant="ghost" onClick={onClose} disabled={processing}>
              Kapat
            </Button>
            <div className="flex gap-2">
              <Button
                variant="destructive"
                onClick={handleReject}
                disabled={processing}
              >
                <XCircle className="h-4 w-4 mr-1" />
                Reddet
              </Button>
              <Button onClick={handleApprove} disabled={processing}>
                <CheckCircle className="h-4 w-4 mr-1" />
                Onayla
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Double Confirmation - Approve */}
      <AlertDialog open={showApproveConfirm} onOpenChange={setShowApproveConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Ödeme Planını Onaylıyor musunuz?
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>
                <strong>Dikkat:</strong> Bu işlem geri alınamaz. Onayladığınızda ödeme planı kesinleşecek ve ödeme sürecine geçilecektir.
              </p>
              {userType === "client" && (
                <p className="text-primary font-medium">
                  Onayladığınızda belirlenen peşinat tutarını ödemeniz gerekecektir.
                </p>
              )}
              <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-800">
                <p className="text-sm text-amber-800 dark:text-amber-200 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Emin misiniz, onaylıyor musunuz?
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={processing}>Hayır, Vazgeç</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmApprove} 
              disabled={processing}
              className="bg-green-600 hover:bg-green-700"
            >
              {processing ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  İşleniyor...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Evet, Onaylıyorum
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Double Confirmation - Reject */}
      <AlertDialog open={showRejectConfirm} onOpenChange={setShowRejectConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-red-500" />
              Ödeme Planını Reddediyor musunuz?
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>
                <strong>Dikkat:</strong> Reddettiğinizde ödeme planı iptal edilecek ve yeniden oluşturulması gerekecektir.
              </p>
              <p>
                {userType === "client" 
                  ? "Avukatınız nedenini ve bilgilerini görecek, size yeni bir plan sunacaktır."
                  : "Müvekkiliniz nedenini görecek. Yeni bir plan oluşturabilirsiniz."
                }
              </p>
              <div className="mt-4 p-3 bg-red-50 dark:bg-red-950/30 rounded-lg border border-red-200 dark:border-red-800">
                <p className="text-sm text-red-800 dark:text-red-200 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Emin misiniz, reddediyor musunuz?
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={processing}>Hayır, Vazgeç</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmReject} 
              disabled={processing}
              className="bg-red-600 hover:bg-red-700"
            >
              {processing ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  İşleniyor...
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 mr-2" />
                  Evet, Reddediyorum
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default PaymentPlanNegotiation;
