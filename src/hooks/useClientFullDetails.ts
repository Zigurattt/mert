import { useEffect, useState, useCallback, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCaseRealtime } from "@/hooks/useCaseRealtime";

export interface ClientInfo {
  id: string;
  name: string;
  email: string;
  phone: string | null;
}

export interface AppointmentRow {
  id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: string | null;
  workflow_status: string | null;
  payment_status: string | null;
  consultation_type: string;
  grand_total: number | null;
  lawyer_net_amount: number;
  meet_link: string | null;
  notes: string | null;
  lawyer_response_deadline: string | null;
  document_upload_deadline: string | null;
  document_correction_deadline: string | null;
  remaining_payment_deadline: string | null;
  created_at: string;
}

export interface PaymentPlanRow {
  id: string;
  appointment_id: string;
  total_amount: number;
  upfront_amount: number;
  installment_count: number;
  installment_amount: number;
  payment_method: string;
  status: string;
  created_at: string;
}

export interface InstallmentRow {
  id: string;
  appointment_id: string;
  payment_plan_id: string;
  installment_number: number;
  amount: number;
  grand_total: number;
  due_date: string;
  status: string;
  paid_at: string | null;
  payment_method: string | null;
  eft_receipt_url: string | null;
  linked_step_title: string | null;
}

export interface CaseFileRow {
  id: string;
  title: string;
  case_type: string;
  case_subtype: string | null;
  status: string;
  progress_percentage: number | null;
  file_number: string | null;
  general_notes: string | null;
  lawyer_role: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface CaseFileStepRow {
  id: string;
  case_file_id: string;
  title: string;
  description: string | null;
  step_order: number;
  is_completed: boolean | null;
  completed_at: string | null;
}

export interface SharedDocRow {
  id: string;
  appointment_id: string;
  sender_id?: string;
  file_name: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  created_at: string;
  folder?: string;
}

export interface NoteRow {
  id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface ReceiptRow {
  id: string;
  appointment_id: string;
  installment_payment_id: string | null;
  amount: number;
  file_path: string;
  file_name: string;
  status: string;
  transfer_date: string | null;
  created_at: string;
}

export interface TimelineEventRow {
  id: string;
  case_listing_id: string;
  event_type: string;
  title: string;
  description: string | null;
  created_at: string | null;
}

export interface HearingRow {
  id: string;
  hearing_date: string;
  court_name: string | null;
  hearing_type: string | null;
  notes: string | null;
  appointment_id: string | null;
  case_file_id: string | null;
}

export interface ClientSourceInfo {
  source: "direct" | "case_listing";
  listingId: string | null;
  listingTitle: string | null;
}

export interface ClientFullKpis {
  activeCases: number;
  totalPaid: number;
  pendingPayment: number;
  nextAppointment: AppointmentRow | null;
  totalAppointments: number;
  pastAppointments: number;
  upcomingAppointments: number;
  firstContact: string | null;
  lastContact: string | null;
}

export interface ClientFullData {
  client: ClientInfo | null;
  appointments: AppointmentRow[];
  paymentPlans: PaymentPlanRow[];
  installments: InstallmentRow[];
  caseFiles: CaseFileRow[];
  caseFileSteps: CaseFileStepRow[];
  documents: SharedDocRow[];
  notes: NoteRow[];
  receipts: ReceiptRow[];
  timeline: TimelineEventRow[];
  hearings: HearingRow[];
  sourceInfo: ClientSourceInfo;
  kpis: ClientFullKpis;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

const ACTIVE_WORKFLOWS = new Set([
  "deposit_pending",
  "awaiting_lawyer_response",
  "awaiting_payment_plan",
  "awaiting_payment_plan_acceptance",
  "awaiting_payment_plan_revision",
  "awaiting_remaining_payment",
  "awaiting_documents",
  "awaiting_admin_approval",
  "awaiting_document_correction",
]);

export function useClientFullDetails(
  clientId: string | null,
  lawyerId: string | null,
  enabled = true,
): ClientFullData {
  const [client, setClient] = useState<ClientInfo | null>(null);
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [paymentPlans, setPaymentPlans] = useState<PaymentPlanRow[]>([]);
  const [installments, setInstallments] = useState<InstallmentRow[]>([]);
  const [caseFiles, setCaseFiles] = useState<CaseFileRow[]>([]);
  const [caseFileSteps, setCaseFileSteps] = useState<CaseFileStepRow[]>([]);
  const [documents, setDocuments] = useState<SharedDocRow[]>([]);
  const [notes, setNotes] = useState<NoteRow[]>([]);
  const [receipts, setReceipts] = useState<ReceiptRow[]>([]);
  const [timeline, setTimeline] = useState<TimelineEventRow[]>([]);
  const [hearings, setHearings] = useState<HearingRow[]>([]);
  const [sourceInfo, setSourceInfo] = useState<ClientSourceInfo>({
    source: "direct",
    listingId: null,
    listingTitle: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    if (!clientId || !lawyerId || !enabled) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const [
        clientRes,
        aptRes,
        cfRes,
        notesRes,
      ] = await Promise.all([
        supabase.from("clients").select("id,name,email,phone").eq("id", clientId).maybeSingle(),
        supabase
          .from("appointments")
          .select(
            "id,appointment_date,start_time,end_time,status,workflow_status,payment_status,consultation_type,grand_total,lawyer_net_amount,meet_link,notes,lawyer_response_deadline,document_upload_deadline,document_correction_deadline,remaining_payment_deadline,created_at",
          )
          .eq("client_id", clientId)
          .eq("lawyer_id", lawyerId)
          .order("appointment_date", { ascending: false }),
        supabase
          .from("lawyer_case_files")
          .select(
            "id,title,case_type,case_subtype,status,progress_percentage,file_number,general_notes,lawyer_role,description,created_at,updated_at",
          )
          .eq("lawyer_id", lawyerId)
          .eq("client_id", clientId)
          .order("updated_at", { ascending: false }),
        supabase
          .from("lawyer_client_notes")
          .select("id,content,created_at,updated_at")
          .eq("lawyer_id", lawyerId)
          .eq("client_id", clientId)
          .order("created_at", { ascending: false }),
      ]);

      if (clientRes.error) throw clientRes.error;
      if (aptRes.error) throw aptRes.error;
      if (cfRes.error) throw cfRes.error;
      if (notesRes.error) throw notesRes.error;

      setClient(clientRes.data ?? null);
      const apts = (aptRes.data || []) as AppointmentRow[];
      setAppointments(apts);
      setCaseFiles((cfRes.data || []) as CaseFileRow[]);
      setNotes((notesRes.data || []) as NoteRow[]);

      const aptIds = apts.map((a) => a.id);
      const cfIds = (cfRes.data || []).map((c: any) => c.id);

      const [planRes, instRes, stepRes, docRes, recRes] = await Promise.all([
        aptIds.length
          ? supabase
              .from("lawyer_payment_plans")
              .select(
                "id,appointment_id,total_amount,upfront_amount,installment_count,installment_amount,payment_method,status,created_at",
              )
              .in("appointment_id", aptIds)
          : Promise.resolve({ data: [], error: null } as any),
        aptIds.length
          ? supabase
              .from("installment_payments")
              .select(
                "id,appointment_id,payment_plan_id,installment_number,amount,grand_total,due_date,status,paid_at,payment_method,eft_receipt_url,linked_step_title",
              )
              .in("appointment_id", aptIds)
              .order("installment_number", { ascending: true })
          : Promise.resolve({ data: [], error: null } as any),
        cfIds.length
          ? supabase
              .from("case_file_steps")
              .select(
                "id,case_file_id,title,description,step_order,is_completed,completed_at",
              )
              .in("case_file_id", cfIds)
              .order("step_order", { ascending: true })
          : Promise.resolve({ data: [], error: null } as any),
        aptIds.length
          ? supabase
              .from("shared_documents")
              .select(
                "id,appointment_id,sender_id,file_name,file_path,file_size,mime_type,created_at,folder",
              )
              .in("appointment_id", aptIds)
              .order("created_at", { ascending: false })
          : Promise.resolve({ data: [], error: null } as any),
        aptIds.length
          ? supabase
              .from("bank_transfer_receipts")
              .select(
                "id,appointment_id,installment_payment_id,amount,file_path,file_name,status,transfer_date,created_at",
              )
              .in("appointment_id", aptIds)
              .order("created_at", { ascending: false })
          : Promise.resolve({ data: [], error: null } as any),
      ]);

      setPaymentPlans((planRes.data || []) as PaymentPlanRow[]);
      setInstallments((instRes.data || []) as InstallmentRow[]);
      setCaseFileSteps((stepRes.data || []) as CaseFileStepRow[]);
      setDocuments((docRes.data || []) as SharedDocRow[]);
      setReceipts((recRes.data || []) as ReceiptRow[]);
      setTimeline([]);

      // Load hearings + source info in parallel
      const [hearRes, srcRes] = await Promise.all([
        supabase
          .from("client_hearings" as any)
          .select("id,hearing_date,court_name,hearing_type,notes,appointment_id,case_file_id")
          .eq("client_id", clientId)
          .eq("lawyer_id", lawyerId)
          .order("hearing_date", { ascending: true }),
        supabase
          .from("case_applications")
          .select("case_listing_id, status, case_listings!inner(id,title,client_id)")
          .eq("lawyer_id", lawyerId)
          .eq("status", "accepted")
          .eq("case_listings.client_id", clientId)
          .limit(1)
          .maybeSingle(),
      ]);

      setHearings(((hearRes as any).data || []) as HearingRow[]);
      const srcRow: any = (srcRes as any).data;
      if (srcRow?.case_listings) {
        setSourceInfo({
          source: "case_listing",
          listingId: srcRow.case_listings.id,
          listingTitle: srcRow.case_listings.title,
        });
      } else {
        setSourceInfo({ source: "direct", listingId: null, listingTitle: null });
      }
    } catch (e: any) {
      console.error("[useClientFullDetails]", e);
      setError(e?.message || "Veriler yüklenemedi");
    } finally {
      setLoading(false);
    }
  }, [clientId, lawyerId, enabled]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Realtime subscriptions
  useCaseRealtime({
    table: "appointments",
    filter: lawyerId ? `lawyer_id=eq.${lawyerId}` : undefined,
    onChange: fetchAll,
    enabled: enabled && !!lawyerId && !!clientId,
  });
  useCaseRealtime({
    table: "installment_payments",
    onChange: fetchAll,
    enabled: enabled && !!clientId,
  });
  useCaseRealtime({
    table: "lawyer_payment_plans",
    onChange: fetchAll,
    enabled: enabled && !!clientId,
  });
  useCaseRealtime({
    table: "case_file_steps",
    onChange: fetchAll,
    enabled: enabled && !!clientId,
  });
  useCaseRealtime({
    table: "lawyer_case_files",
    onChange: fetchAll,
    enabled: enabled && !!clientId,
  });

  const kpis = useMemo<ClientFullKpis>(() => {
    const activeCases = appointments.filter((a) =>
      ACTIVE_WORKFLOWS.has(a.workflow_status || ""),
    ).length;
    const paidInstallments = installments.filter((i) => i.status === "paid");
    const pendingInstallments = installments.filter(
      (i) => i.status !== "paid" && i.status !== "cancelled",
    );
    const totalPaid = paidInstallments.reduce(
      (sum, i) => sum + Number(i.grand_total ?? i.amount ?? 0),
      0,
    );
    const pendingPayment = pendingInstallments.reduce(
      (sum, i) => sum + Number(i.grand_total ?? i.amount ?? 0),
      0,
    );

    const today = new Date(new Date().toDateString());
    const upcoming = appointments
      .filter(
        (a) =>
          new Date(a.appointment_date) >= today && a.status !== "cancelled",
      )
      .sort(
        (a, b) =>
          new Date(a.appointment_date).getTime() -
          new Date(b.appointment_date).getTime(),
      );
    const past = appointments.filter(
      (a) => new Date(a.appointment_date) < today,
    );

    const sortedByDate = [...appointments].sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );
    const firstContact = sortedByDate[0]?.created_at || null;
    const lastContact =
      sortedByDate[sortedByDate.length - 1]?.created_at || null;

    return {
      activeCases,
      totalPaid,
      pendingPayment,
      nextAppointment: upcoming[0] || null,
      totalAppointments: appointments.length,
      pastAppointments: past.length,
      upcomingAppointments: upcoming.length,
      firstContact,
      lastContact,
    };
  }, [appointments, installments]);

  return {
    client,
    appointments,
    paymentPlans,
    installments,
    caseFiles,
    caseFileSteps,
    documents,
    notes,
    receipts,
    timeline,
    hearings,
    sourceInfo,
    kpis,
    loading,
    error,
    refetch: fetchAll,
  };
}
