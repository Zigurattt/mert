import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function generateRoomId(len = 48): string {
  const bytes = new Uint8Array(Math.ceil((len * 3) / 4));
  crypto.getRandomValues(bytes);
  const b64 = btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
  return b64.length >= len ? b64.slice(0, len) : generateRoomId(len);
}

function buildJitsiUrl(roomId: string): string {
  return `https://meet.jit.si/${encodeURIComponent(roomId)}#config.startWithAudioMuted=true&config.startWithVideoMuted=true`;
}

function parseISOOrThrow(v: string): Date {
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) throw new Error("Invalid startAt");
  return d;
}

const ALLOWED_TYPES = new Set(["danismanlik", "dava", "arabuluculuk", "diger"]);

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405, headers: corsHeaders });
    }

    const { appointmentId, lawyerId, clientId, startAt, meetingType, roomLen } = await req.json();

    if (!lawyerId || !clientId || !startAt) {
      return new Response(JSON.stringify({ error: "lawyerId, clientId, startAt required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const mt = (meetingType ?? "danismanlik").toString();
    if (!ALLOWED_TYPES.has(mt)) {
      return new Response(JSON.stringify({ error: "Invalid meetingType" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const start = parseISOOrThrow(startAt);
    // open_at = start_at - 3 dakika
    const openAt = new Date(start.getTime() - 3 * 60 * 1000);

    const roomId = generateRoomId(Number.isFinite(roomLen) ? roomLen : 48);
    const joinUrl = buildJitsiUrl(roomId);

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) throw new Error("Missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY");

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Check if meeting already exists for this appointment
    if (appointmentId) {
      const { data: existing } = await supabase
        .from("meetings")
        .select("id, join_url, start_at, open_at, status")
        .eq("appointment_id", appointmentId)
        .single();

      if (existing) {
        return new Response(JSON.stringify({
          meetingId: existing.id,
          joinUrl: existing.join_url,
          startAt: existing.start_at,
          openAt: existing.open_at,
          status: existing.status,
          existing: true
        }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
    }

    const { data, error } = await supabase
      .from("meetings")
      .insert([{
        appointment_id: appointmentId || null,
        lawyer_id: lawyerId,
        client_id: clientId,
        meeting_type: mt,
        room_id: roomId,
        join_url: joinUrl,
        start_at: start.toISOString(),
        open_at: openAt.toISOString(),
        status: "scheduled"
      }])
      .select()
      .single();

    if (error) throw new Error(error.message);

    return new Response(JSON.stringify({
      meetingId: data.id,
      meetingType: data.meeting_type,
      joinUrl: data.join_url,
      startAt: data.start_at,
      openAt: data.open_at,
      status: data.status
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

  } catch (e) {
    console.error("create-meeting error:", e);
    return new Response(JSON.stringify({ error: String(e?.message ?? e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
});
