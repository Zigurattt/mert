// Favori karar yönetimi — Supabase ile çoklu cihaz senkron.
import { supabase } from "@/integrations/supabase/client";

export interface FavoriteDecision {
  id: string;
  document_id: string;
  source: string;
  court: string;
  case_number: string | null;
  decision_date: string | null;
  title: string;
  summary: string | null;
  source_url: string | null;
  markdown_excerpt: string | null;
  device_label: string | null;
  tags: string[] | null;
  created_at: string;
}

export async function listFavorites(): Promise<FavoriteDecision[]> {
  const { data, error } = await supabase
    .from("saved_legal_decisions")
    .select("id, document_id, source, court, case_number, decision_date, title, summary, source_url, markdown_excerpt, device_label, tags, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return (data ?? []) as FavoriteDecision[];
}

export async function isFavorite(documentId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("saved_legal_decisions")
    .select("id")
    .eq("document_id", documentId)
    .maybeSingle();
  if (error) return false;
  return !!data;
}

function deviceLabel(): string {
  if (typeof navigator === "undefined") return "unknown";
  const ua = navigator.userAgent;
  const m = ua.match(/(Chrome|Firefox|Safari|Edge|Opera)/i);
  const browser = m?.[1] ?? "Browser";
  const platform = /Mobi/i.test(ua) ? "Mobile" : /Mac/i.test(ua) ? "Mac" : /Win/i.test(ua) ? "Windows" : /Linux/i.test(ua) ? "Linux" : "Web";
  return `${platform} • ${browser}`;
}

export async function addFavorite(d: {
  documentId: string;
  source?: string;
  court: string;
  caseNumber?: string | null;
  decisionDate?: string | null;
  title: string;
  summary?: string | null;
  sourceUrl?: string | null;
  markdownExcerpt?: string | null;
  tags?: string[];
}): Promise<void> {
  const { data: userRes } = await supabase.auth.getUser();
  const userId = userRes.user?.id;
  if (!userId) throw new Error("Oturum açın");
  const { error } = await supabase.from("saved_legal_decisions").upsert({
    user_id: userId,
    document_id: d.documentId,
    source: d.source ?? "yargi-mcp",
    court: d.court,
    case_number: d.caseNumber ?? null,
    decision_date: d.decisionDate ?? null,
    title: d.title,
    summary: d.summary ?? null,
    source_url: d.sourceUrl ?? null,
    markdown_excerpt: d.markdownExcerpt ?? null,
    device_label: deviceLabel(),
    tags: d.tags ?? null,
  }, { onConflict: "user_id,document_id" });
  if (error) throw error;
}

export async function removeFavorite(documentId: string): Promise<void> {
  const { error } = await supabase.from("saved_legal_decisions").delete().eq("document_id", documentId);
  if (error) throw error;
}
