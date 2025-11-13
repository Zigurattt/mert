import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Lock, Send, User } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";

interface Message {
  id: string;
  appointment_id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

interface SecureMessagingProps {
  appointmentId: string;
}

export const SecureMessaging = ({ appointmentId }: SecureMessagingProps) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLocked, setIsLocked] = useState(true);
  const [lockReason, setLockReason] = useState("");
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    checkAccessAndFetchMessages();
    const channel = subscribeToMessages();
    
    return () => {
      supabase.removeChannel(channel);
    };
  }, [appointmentId, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const checkAccessAndFetchMessages = async () => {
    if (!user) return;

    try {
      // Check appointment status and payment
      const { data: appointment, error: appointmentError } = await supabase
        .from("appointments")
        .select(`
          *,
          client:clients(user_id),
          lawyer:lawyers(user_id)
        `)
        .eq("id", appointmentId)
        .single();

      if (appointmentError) throw appointmentError;

      // Check if user is part of this appointment
      const isClient = appointment.client?.user_id === user.id;
      const isLawyer = appointment.lawyer?.user_id === user.id;

      if (!isClient && !isLawyer) {
        setIsLocked(true);
        setLockReason("Bu görüşmeye erişim yetkiniz yok.");
        setLoading(false);
        return;
      }

      // Check payment status
      if (appointment.payment_status !== "paid") {
        setIsLocked(true);
        setLockReason(
          "Güvenlik ve iş yükü yönetimi nedeniyle, ödeme tamamlanmadan mesajlaşma paneli kapalıdır. Lütfen randevu ücretini ödeyerek mesajlaşmayı başlatın."
        );
        setLoading(false);
        return;
      }

      // Check appointment confirmation
      if (appointment.status !== "confirmed") {
        setIsLocked(true);
        setLockReason(
          "Mesajlaşma yalnızca onaylanmış randevular için aktif edilir. Lütfen avukatınızın randevuyu onaylamasını bekleyin."
        );
        setLoading(false);
        return;
      }

      // All checks passed - unlock messaging
      setIsLocked(false);
      await fetchMessages();
    } catch (error) {
      console.error("Error checking access:", error);
      toast.error("Erişim kontrolü sırasında hata oluştu");
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("appointment_id", appointmentId)
        .order("created_at", { ascending: true });

      if (error) throw error;
      setMessages(data || []);
    } catch (error) {
      console.error("Error fetching messages:", error);
      toast.error("Mesajlar yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const subscribeToMessages = () => {
    const channel = supabase
      .channel(`messages:${appointmentId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `appointment_id=eq.${appointmentId}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as Message]);
        }
      )
      .subscribe();

    return channel;
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !user) return;

    try {
      const { error } = await supabase.from("messages").insert({
        appointment_id: appointmentId,
        sender_id: user.id,
        content: newMessage.trim(),
      });

      if (error) throw error;

      setNewMessage("");
      toast.success("Mesaj gönderildi");
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Mesaj gönderilemedi");
    }
  };

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Güvenli Mesajlaşma</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Yükleniyor...</p>
        </CardContent>
      </Card>
    );
  }

  if (isLocked) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Güvenli Mesajlaşma - Kilitli
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <Lock className="h-4 w-4" />
            <AlertDescription className="ml-2">{lockReason}</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col h-[600px]">
      <CardHeader>
        <CardTitle>Güvenli Mesajlaşma</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4 p-4">
        <ScrollArea className="flex-1 pr-4" ref={scrollRef}>
          <div className="space-y-4">
            {messages.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Henüz mesaj yok. İlk mesajı gönderin!
              </p>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.sender_id === user?.id
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[70%] rounded-lg p-3 ${
                      message.sender_id === user?.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <User className="h-4 w-4 mt-1 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm break-words">{message.content}</p>
                        <p
                          className={`text-xs mt-1 ${
                            message.sender_id === user?.id
                              ? "text-primary-foreground/70"
                              : "text-muted-foreground"
                          }`}
                        >
                          {formatDistanceToNow(new Date(message.created_at), {
                            addSuffix: true,
                            locale: tr,
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        <div className="flex gap-2">
          <Textarea
            placeholder="Mesajınızı yazın..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            className="min-h-[60px] max-h-[120px]"
          />
          <Button
            onClick={sendMessage}
            disabled={!newMessage.trim()}
            size="icon"
            className="h-[60px] w-[60px]"
          >
            <Send className="h-5 w-5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
