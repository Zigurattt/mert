// Shared types for client-authored payment plan proposals (non-binding drafts → lawyer review)

export type ProposalStatus = "draft" | "proposed" | "accepted" | "rejected" | "withdrawn";
export type PaymentMethod = "credit" | "eft" | "mixed";
export type DownPaymentMode = "amount" | "percent";

export interface PlanRow {
  index: number;
  dueDate: string;
  amount: number;
  method: "credit" | "eft";
  note?: string;
}

export interface PaymentPlanProposal {
  id: string;
  client_id: string;
  lawyer_id: string | null;
  application_id: string | null;
  case_listing_id: string | null;
  case_title: string | null;
  status: ProposalStatus;
  total_amount: number;
  down_payment: number;
  down_payment_mode: DownPaymentMode;
  down_payment_value: number;
  installments: number;
  payment_method: PaymentMethod;
  custom_eft_amount: number;
  plan_rows: PlanRow[];
  client_note: string | null;
  lawyer_response_note: string | null;
  proposed_at: string | null;
  responded_at: string | null;
  created_at: string;
  updated_at: string;
}

export const STATUS_LABEL: Record<ProposalStatus, string> = {
  draft: "Taslak",
  proposed: "İncelemede",
  accepted: "Onaylandı",
  rejected: "Reddedildi",
  withdrawn: "Geri Çekildi",
};

export const STATUS_TONE: Record<ProposalStatus, string> = {
  draft: "bg-muted text-muted-foreground border-border",
  proposed: "bg-amber-500/10 text-amber-600 border-amber-500/30",
  accepted: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
  rejected: "bg-destructive/10 text-destructive border-destructive/30",
  withdrawn: "bg-muted text-muted-foreground border-border",
};

export const METHOD_LABEL: Record<"credit" | "eft", string> = {
  credit: "Kredi Kartı",
  eft: "EFT/Havale",
};
