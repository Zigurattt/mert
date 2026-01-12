import { supabase } from "@/integrations/supabase/client";

export interface CreateMeetingParams {
  appointmentId?: string;
  lawyerId: string;
  clientId: string;
  startAt: string;
  meetingType?: "danismanlik" | "dava" | "arabuluculuk" | "diger";
}

export interface CreateMeetingResult {
  meetingId: string;
  meetingType: string;
  joinUrl: string;
  startAt: string;
  openAt: string;
  status: string;
  existing?: boolean;
}

export interface JoinMeetingParams {
  meetingId: string;
  actorRole: "lawyer" | "client";
  actorId: string;
  actorName: string;
}

export interface JoinMeetingResult {
  meetingId: string;
  joinUrl: string;
  status: string;
  startAt: string;
  openAt: string;
  appointmentId?: string;
}

export interface JoinMeetingError {
  error: string;
  openAt?: string;
  startAt?: string;
  remainingMinutes?: number;
  message?: string;
}

/**
 * Create a new meeting or get existing one for an appointment
 */
export async function createMeeting(params: CreateMeetingParams): Promise<CreateMeetingResult> {
  const { data, error } = await supabase.functions.invoke('create-meeting', {
    body: params
  });

  if (error) {
    throw new Error(error.message || "Failed to create meeting");
  }

  if (data.error) {
    throw new Error(data.error);
  }

  return data as CreateMeetingResult;
}

/**
 * Join a meeting - validates time and sends notifications
 */
export async function joinMeeting(params: JoinMeetingParams): Promise<JoinMeetingResult | JoinMeetingError> {
  const { data, error } = await supabase.functions.invoke('join-meeting', {
    body: params
  });

  if (error) {
    throw new Error(error.message || "Failed to join meeting");
  }

  return data;
}

/**
 * Check if meeting can be joined (time validation)
 */
export function canJoinMeeting(openAt: string): { canJoin: boolean; remainingMinutes: number } {
  const now = Date.now();
  const openAtMs = new Date(openAt).getTime();
  const canJoin = now >= openAtMs;
  const remainingMinutes = Math.max(0, Math.ceil((openAtMs - now) / 60000));
  
  return { canJoin, remainingMinutes };
}

/**
 * Get meeting by appointment ID
 */
export async function getMeetingByAppointment(appointmentId: string) {
  const { data, error } = await supabase
    .from("meetings")
    .select("*")
    .eq("appointment_id", appointmentId)
    .single();

  if (error && error.code !== "PGRST116") {
    throw error;
  }

  return data;
}

/**
 * Get user's upcoming meetings
 */
export async function getUpcomingMeetings(userId: string, userRole: "lawyer" | "client") {
  const column = userRole === "lawyer" ? "lawyer_id" : "client_id";
  
  const { data, error } = await supabase
    .from("meetings")
    .select("*")
    .eq(column, userId)
    .in("status", ["scheduled", "active"])
    .gte("start_at", new Date().toISOString())
    .order("start_at", { ascending: true });

  if (error) throw error;
  return data;
}

/**
 * End a meeting
 */
export async function endMeeting(meetingId: string) {
  const { error } = await supabase
    .from("meetings")
    .update({
      status: "ended",
      ended_at: new Date().toISOString()
    })
    .eq("id", meetingId);

  if (error) throw error;
}
