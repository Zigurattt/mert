// Avukatın geçmişte ürettiği belgeler + sürüm/indirme geçmişi
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, FileText, History, Download, ChevronDown } from "lucide-react";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { exportDocument, type ExportFormat } from "@/lib/documents/exportService";
import { toast } from "sonner";

interface DocRow {
  id: string;
  template_title: string;
  specialization: string;
  template_category: string;
  status: string;
  version: number;
  created_at: string;
  download_count: number | null;
  doc_model: any;
}

export const DocumentHistoryList = ({ lawyerId }: { lawyerId: string }) => {
  const [docs, setDocs] = useState<DocRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [versions, setVersions] = useState<Record<string, any[]>>({});
  const [downloads, setDownloads] = useState<Record<string, any[]>>({});

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data, error } = await supabase
        .from("generated_case_documents")
        .select("id, template_title, specialization, template_category, status, version, created_at, download_count, doc_model")
        .eq("lawyer_id", lawyerId)
        .order("created_at", { ascending: false })
        .limit(100);
      if (!mounted) return;
      if (error) toast.error("Belgeler yüklenemedi");
      setDocs((data as any) || []);
      setLoading(false);
    })();
    return () => { mounted = false; };
  }, [lawyerId]);

  const loadDetails = async (docId: string) => {
    if (versions[docId]) return;
    const [{ data: v }, { data: d }] = await Promise.all([
      supabase.from("document_versions" as any).select("*").eq("document_id", docId).order("version", { ascending: false }),
      supabase.from("document_downloads" as any).select("*").eq("document_id", docId).order("downloaded_at", { ascending: false }),
    ]);
    setVersions((p) => ({ ...p, [docId]: (v as any[]) || [] }));
    setDownloads((p) => ({ ...p, [docId]: (d as any[]) || [] }));
  };

  const reExport = async (doc: DocRow, fmt: ExportFormat) => {
    if (!doc.doc_model) { toast.error("Belge modeli bulunamadı"); return; }
    try {
      await exportDocument(doc.doc_model, fmt);
      await supabase.from("document_downloads" as any).insert({ document_id: doc.id, format: fmt, downloaded_by: lawyerId });
      toast.success(`${fmt.toUpperCase()} indirildi`);
    } catch (e: any) { toast.error(e?.message || "İndirilemedi"); }
  };

  if (loading) {
    return <div className="flex items-center justify-center py-8 text-muted-foreground"><Loader2 className="w-5 h-5 animate-spin mr-2" /> Yükleniyor…</div>;
  }
  if (!docs.length) {
    return <Card className="p-6 text-center text-sm text-muted-foreground">Henüz belge üretmediniz. Üst kısımdan "Yeni Belge Üret"e basarak başlayın.</Card>;
  }

  return (
    <div className="space-y-2">
      {docs.map((d) => (
        <Card key={d.id} className="p-3">
          <Collapsible open={expanded === d.id} onOpenChange={(o) => { setExpanded(o ? d.id : null); if (o) loadDetails(d.id); }}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <FileText className="w-4 h-4 text-primary shrink-0" />
                  <span className="font-medium text-sm truncate">{d.template_title}</span>
                  <Badge variant="outline" className="text-[10px]">{d.specialization}</Badge>
                  <Badge variant="secondary" className="text-[10px]">v{d.version}</Badge>
                  <Badge variant={d.status === "final" ? "default" : "outline"} className="text-[10px]">{d.status}</Badge>
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {format(parseISO(d.created_at), "d MMM yyyy HH:mm", { locale: tr })} · {d.download_count || 0} indirme
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button size="sm" variant="outline" onClick={() => reExport(d, "docx")} title="Word indir"><Download className="w-3.5 h-3.5" /></Button>
                <CollapsibleTrigger asChild>
                  <Button size="sm" variant="ghost"><ChevronDown className={`w-4 h-4 transition-transform ${expanded === d.id ? "rotate-180" : ""}`} /></Button>
                </CollapsibleTrigger>
              </div>
            </div>
            <CollapsibleContent className="mt-3 pt-3 border-t space-y-3">
              <div>
                <div className="flex items-center gap-1 text-xs font-medium mb-1.5"><History className="w-3.5 h-3.5" /> Sürüm Geçmişi</div>
                {(versions[d.id] || []).length === 0 ? (
                  <p className="text-[11px] text-muted-foreground">Henüz alternatif sürüm yok.</p>
                ) : (
                  <ul className="text-[11px] space-y-0.5">
                    {(versions[d.id] || []).map((v) => (
                      <li key={v.id}>v{v.version} — {format(parseISO(v.created_at), "d MMM HH:mm", { locale: tr })} ({v.status})</li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <div className="flex items-center gap-1 text-xs font-medium mb-1.5"><Download className="w-3.5 h-3.5" /> İndirme Geçmişi</div>
                {(downloads[d.id] || []).length === 0 ? (
                  <p className="text-[11px] text-muted-foreground">Hiç indirme yok.</p>
                ) : (
                  <ul className="text-[11px] space-y-0.5">
                    {(downloads[d.id] || []).slice(0, 10).map((dl) => (
                      <li key={dl.id}>{dl.format.toUpperCase()} — {format(parseISO(dl.downloaded_at), "d MMM HH:mm", { locale: tr })}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="flex flex-wrap gap-1">
                <Button size="sm" variant="outline" onClick={() => reExport(d, "docx")}>Word</Button>
                <Button size="sm" variant="outline" onClick={() => reExport(d, "pdf")}>PDF</Button>
                <Button size="sm" variant="outline" onClick={() => reExport(d, "udf")}>UDF</Button>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </Card>
      ))}
    </div>
  );
};

export default DocumentHistoryList;
