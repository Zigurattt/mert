import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { RealtimeChannel } from "@supabase/supabase-js";

/**
 * Hook that listens to real-time events across key tables
 * and shows in-app toast notifications for important changes.
 */
export function useRealtimeNotifications(userId: string | null, userType: "client" | "lawyer") {
  const { toast } = useToast();
  const channelRef = useRef<RealtimeChannel | null>(null);

  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel(`realtime-notifs-${userId}-${Date.now()}`)
      // Appointment changes
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "appointments",
        filter: userType === "client" ? `client_id=eq.${userId}` : `lawyer_id=eq.${userId}`,
      }, (payload) => {
        toast({
          title: "📅 Yeni Randevu",
          description: `Yeni bir randevu oluşturuldu: ${payload.new.appointment_date}`,
        });
      })
      .on("postgres_changes", {
        event: "UPDATE",
        schema: "public",
        table: "appointments",
        filter: userType === "client" ? `client_id=eq.${userId}` : `lawyer_id=eq.${userId}`,
      }, (payload) => {
        const status = payload.new.status;
        const wfStatus = payload.new.workflow_status;
        if (status === "confirmed") {
          toast({ title: "✅ Randevu Onaylandı", description: "Randevunuz onaylandı." });
        } else if (status === "cancelled") {
          toast({ title: "❌ Randevu İptal", description: "Randevunuz iptal edildi.", variant: "destructive" });
        } else if (wfStatus) {
          toast({ title: "🔄 İş Akışı Güncellendi", description: `Durum: ${wfStatus}` });
        }
      })
      // Payment events
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "bank_transfer_receipts",
      }, () => {
        toast({ title: "💰 Yeni Dekont", description: "Yeni bir banka transfer dekontu yüklendi." });
      })
      .on("postgres_changes", {
        event: "UPDATE",
        schema: "public",
        table: "client_balances",
        filter: userType === "client" ? `client_id=eq.${userId}` : undefined,
      }, (payload) => {
        if (userType === "client") {
          toast({ title: "💳 Bakiye Güncellendi", description: `Yeni bakiye: ${payload.new.balance?.toLocaleString('tr-TR')}₺` });
        }
      })
      // Notification table (catch-all for system notifications)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "notifications",
        filter: `user_id=eq.${userId}`,
      }, (payload) => {
        const n = payload.new as any;
        if (n.type !== "meeting_joined") { // meeting_joined handled by useMeetingNotifications
          toast({ title: n.title || "🔔 Bildirim", description: n.message || "Yeni bir bildiriminiz var." });
        }
      })
      // Messages
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "messages",
      }, (payload) => {
        const msg = payload.new as any;
        // Only notify if message is for this user (receiver)
        if (msg.receiver_id === userId) {
          toast({ title: "💬 Yeni Mesaj", description: msg.content?.slice(0, 80) || "Yeni bir mesajınız var." });
        }
      })
      .subscribe();

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [userId, userType, toast]);
}
