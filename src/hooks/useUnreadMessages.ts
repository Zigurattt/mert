import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export const useUnreadMessages = () => {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchUnreadCount = useCallback(async () => {
    if (!user) {
      setUnreadCount(0);
      setLoading(false);
      return;
    }

    try {
      // Get all appointments for this user (as client or lawyer)
      const { data: clientData } = await supabase
        .from("clients")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      const { data: lawyerData } = await supabase
        .from("lawyers")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      let appointmentIds: string[] = [];

      if (clientData) {
        const { data: clientAppointments } = await supabase
          .from("appointments")
          .select("id")
          .eq("client_id", clientData.id)
          .eq("status", "confirmed")
          .eq("payment_status", "paid");
        
        if (clientAppointments) {
          appointmentIds = [...appointmentIds, ...clientAppointments.map(a => a.id)];
        }
      }

      if (lawyerData) {
        const { data: lawyerAppointments } = await supabase
          .from("appointments")
          .select("id")
          .eq("lawyer_id", lawyerData.id)
          .eq("status", "confirmed")
          .eq("payment_status", "paid");
        
        if (lawyerAppointments) {
          appointmentIds = [...appointmentIds, ...lawyerAppointments.map(a => a.id)];
        }
      }

      if (appointmentIds.length === 0) {
        setUnreadCount(0);
        setLoading(false);
        return;
      }

      // Count unread messages (not sent by current user)
      const { count, error } = await supabase
        .from("messages")
        .select("*", { count: "exact", head: true })
        .in("appointment_id", appointmentIds)
        .eq("is_read", false)
        .neq("sender_id", user.id);

      if (error) throw error;
      setUnreadCount(count || 0);
    } catch (error) {
      console.error("Error fetching unread count:", error);
      setUnreadCount(0);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchUnreadCount();

    // Subscribe to new messages
    const channel = supabase
      .channel("unread-messages")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "messages",
        },
        () => {
          fetchUnreadCount();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchUnreadCount]);

  return { unreadCount, loading, refetch: fetchUnreadCount };
};

export default useUnreadMessages;
