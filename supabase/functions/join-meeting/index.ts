import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405, headers: corsHeaders });
    }

    const { meetingId, actorRole, actorId, actorName } = await req.json();
    
    if (!meetingId) {
      return new Response(JSON.stringify({ error: "meetingId required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) throw new Error("Missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY");

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // 1) Get meeting
    const { data: meeting, error: mErr } = await supabase
      .from("meetings")
      .select("id, lawyer_id, client_id, join_url, start_at, open_at, status, started_at, meeting_type, appointment_id")
      .eq("id", meetingId)
      .single();

    if (mErr || !meeting) throw new Error(mErr?.message ?? "Meeting not found");

    // 2) Check 30 minute gate (before) and 5 minute buffer (after)
    const now = Date.now();
    const openAtMs = new Date(meeting.open_at).getTime();
    const startAtMs = new Date(meeting.start_at).getTime();
    
    if (now < openAtMs) {
      const remainingMs = openAtMs - now;
      const remainingMinutes = Math.ceil(remainingMs / 60000);
      
      return new Response(JSON.stringify({
        error: "MEETING_NOT_OPEN_YET",
        openAt: meeting.open_at,
        startAt: meeting.start_at,
        remainingMinutes,
        message: `Toplantı linki ${remainingMinutes} dakika sonra aktif olacak.`
      }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Check if meeting time has passed (start_at + duration + 5 min buffer)
    // Default duration: 60 minutes if not specified
    const durationMs = 60 * 60 * 1000; // 1 hour default
    const endTimeWithBuffer = startAtMs + durationMs + (5 * 60 * 1000);
    if (now > endTimeWithBuffer && meeting.status !== "active") {
      return new Response(JSON.stringify({
        error: "MEETING_EXPIRED",
        message: "Toplantı süresi sona ermiştir."
      }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // 3) Auto-activate on first join
    let becameActive = false;
    if (meeting.status === "scheduled") {
      const { error: uErr } = await supabase
        .from("meetings")
        .update({ status: "active", started_at: new Date().toISOString() })
        .eq("id", meetingId)
        .eq("status", "scheduled");

      if (!uErr) becameActive = true;
    }

    // 4) Record participant join
    if (actorId) {
      await supabase
        .from("meeting_participants")
        .insert([{
          meeting_id: meetingId,
          user_id: actorId,
          user_role: actorRole || "unknown"
        }]);
    }

    // 5) Send notification to lawyer if client joins
    if ((actorRole ?? "").toLowerCase() === "client") {
      // Get client name for notification
      const clientName = actorName || "Müvekkil";
      
      const { error: nErr } = await supabase
        .from("notifications")
        .insert([{
          user_id: meeting.lawyer_id,
          type: "meeting_joined",
          title: "Müvekkil toplantıya katıldı",
          message: `${clientName} toplantıya giriş yaptı. Görüşmeyi başlatabilirsiniz.`,
          related_id: meetingId,
          related_type: "meeting"
        }]);

      if (nErr) console.error("notification insert failed:", nErr.message);
    }

    // 6) Send notification to client if lawyer joins
    if ((actorRole ?? "").toLowerCase() === "lawyer") {
      const lawyerName = actorName || "Avukat";
      
      const { error: nErr } = await supabase
        .from("notifications")
        .insert([{
          user_id: meeting.client_id,
          type: "meeting_joined",
          title: "Avukat toplantıya katıldı",
          message: `${lawyerName} toplantıya giriş yaptı. Görüşme başlıyor.`,
          related_id: meetingId,
          related_type: "meeting"
        }]);

      if (nErr) console.error("notification insert failed:", nErr.message);
    }

    // 7) Return join URL
    return new Response(JSON.stringify({
      meetingId: meeting.id,
      joinUrl: meeting.join_url,
      status: becameActive ? "active" : meeting.status,
      startAt: meeting.start_at,
      openAt: meeting.open_at,
      appointmentId: meeting.appointment_id
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

  } catch (e) {
    console.error("join-meeting error:", e);
    return new Response(JSON.stringify({ error: String(e?.message ?? e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
});
