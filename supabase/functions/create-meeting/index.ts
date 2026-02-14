import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function sanitizeName(name: string): string {
  // Türkçe karakterleri dönüştür ve sadece alfanumerik karakterleri tut
  return name
    .replace(/ğ/g, "g").replace(/Ğ/g, "G")
    .replace(/ü/g, "u").replace(/Ü/g, "U")
    .replace(/ş/g, "s").replace(/Ş/g, "S")
    .replace(/ı/g, "i").replace(/İ/g, "I")
    .replace(/ö/g, "o").replace(/Ö/g, "O")
    .replace(/ç/g, "c").replace(/Ç/g, "C")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, 30); // Max 30 karakter
}

function generateRandomNumber(): string {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6 haneli
}

function generateRoomId(lawyerName?: string): string {
  const sanitized = lawyerName ? sanitizeName(lawyerName) : "Avukat";
  const randomNum = generateRandomNumber();
  return `Avukatimdan-${sanitized}-${randomNum}`;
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

    const { appointmentId, lawyerId, clientId, startAt, meetingType, lawyerName } = await req.json();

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
    // open_at = start_at - 30 dakika
    const openAt = new Date(start.getTime() - 30 * 60 * 1000);

    const roomId = generateRoomId(lawyerName);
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
