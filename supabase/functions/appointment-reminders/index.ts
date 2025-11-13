import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Appointment {
  id: string;
  appointment_date: string;
  start_time: string;
  client_id: string;
  lawyer_id: string;
  clients: { name: string; email: string };
  lawyers: { name: string };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const now = new Date();
    const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const in1Hour = new Date(now.getTime() + 60 * 60 * 1000);

    console.log("Checking for appointments to remind...");

    // Get appointments in next 24 hours
    const { data: appointments24h, error: error24h } = await supabase
      .from("appointments")
      .select(`
        id,
        appointment_date,
        start_time,
        client_id,
        lawyer_id,
        clients (name, email),
        lawyers (name)
      `)
      .eq("status", "confirmed")
      .gte("appointment_date", now.toISOString().split("T")[0])
      .lte("appointment_date", in24Hours.toISOString().split("T")[0]);

    if (error24h) throw error24h;

    // Process 24-hour reminders
    for (const apt of (appointments24h as any[]) || []) {
      const appointmentDateTime = new Date(`${apt.appointment_date}T${apt.start_time}`);
      const timeDiff = appointmentDateTime.getTime() - now.getTime();
      const hoursDiff = timeDiff / (1000 * 60 * 60);

      // Send 24h reminder if between 23-25 hours away
      if (hoursDiff >= 23 && hoursDiff <= 25) {
        const { data: existing } = await supabase
          .from("appointment_reminders")
          .select("id")
          .eq("appointment_id", apt.id)
          .eq("reminder_type", "24h")
          .single();

        if (!existing) {
          // Send email notification
          await supabase.functions.invoke("send-email-notification", {
            body: {
              to: apt.clients.email,
              subject: "Randevu Hatırlatması - 24 Saat",
              template: "appointment_reminder_24h",
              data: {
                clientName: apt.clients.name,
                lawyerName: apt.lawyers.name,
                appointmentDate: new Date(appointmentDateTime).toLocaleDateString("tr-TR"),
                appointmentTime: apt.start_time,
              },
            },
          });

          // Log reminder
          await supabase.from("appointment_reminders").insert({
            appointment_id: apt.id,
            reminder_type: "24h",
            sent_at: now.toISOString(),
          });

          console.log(`Sent 24h reminder for appointment ${apt.id}`);
        }
      }

      // Send 1h reminder if between 0.5-1.5 hours away
      if (hoursDiff >= 0.5 && hoursDiff <= 1.5) {
        const { data: existing } = await supabase
          .from("appointment_reminders")
          .select("id")
          .eq("appointment_id", apt.id)
          .eq("reminder_type", "1h")
          .single();

        if (!existing) {
          // Send email notification
          await supabase.functions.invoke("send-email-notification", {
            body: {
              to: apt.clients.email,
              subject: "Randevu Hatırlatması - 1 Saat",
              template: "appointment_reminder_1h",
              data: {
                clientName: apt.clients.name,
                lawyerName: apt.lawyers.name,
                appointmentDate: new Date(appointmentDateTime).toLocaleDateString("tr-TR"),
                appointmentTime: apt.start_time,
              },
            },
          });

          // Log reminder
          await supabase.from("appointment_reminders").insert({
            appointment_id: apt.id,
            reminder_type: "1h",
            sent_at: now.toISOString(),
          });

          console.log(`Sent 1h reminder for appointment ${apt.id}`);
        }
      }
    }

    return new Response(
      JSON.stringify({ success: true, message: "Reminders processed" }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: any) {
    console.error("Error processing reminders:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
