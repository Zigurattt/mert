import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  ArrowLeft,
  Mail,
  Phone,
  MessageSquare,
  Video,
  Plus,
  CalendarPlus,
  StickyNote,
  Briefcase,
  CreditCard,
  FileText,
  Activity,
  Lock,
  Save,
  Trash2,
  Download,
  AlertTriangle,
  PieChart as PieIcon,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useClientFullDetails } from "@/hooks/useClientFullDetails";
import { ClientKPIBar } from "./ClientKPIBar";
import { CaseStageCard } from "./CaseStageCard";
import { PaymentPlanWidget } from "./PaymentPlanWidget";
import { ClientActivityTimeline } from "./ClientActivityTimeline";
import { MonthlyPaymentChart } from "./MonthlyPaymentChart";
import { PaymentFlowInfo } from "./PaymentFlowInfo";
import { UpcomingDeadlines } from "./UpcomingDeadlines";
import CollapsibleHearingPanel from "@/components/hearing/CollapsibleHearingPanel";
import { ClientSourceBadge } from "./ClientSourceBadge";
import { HearingDateModal } from "./HearingDateModal";
import { DemoAppointmentCreatorModal } from "./DemoAppointmentCreatorModal";
import { QuickActionBar } from "./QuickActionBar";
import { FinancialTransparencyCard } from "./FinancialTransparencyCard";
import { CaseDurationBadge } from "./CaseDurationBadge";
import { AISummaryButton } from "./AISummaryButton";
import { SecureMessaging } from "@/components/SecureMessaging";
import { ClientDocumentsTab } from "./ClientDocumentsTab";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { generateDemoClientFullDetails } from "@/utils/demoDataGenerator";
import { Gavel, CalendarPlus as CalIcon, Pencil, ArrowRight, Scale, ChevronDown } from "lucide-react";
import { getCaseTypeLabel, getCaseSubtypeLabel } from "@/constants/caseWorkflows";
import { CaseFileDetail } from "@/components/lawyer-case-files/CaseFileDetail";
import { CaseDocumentPreviewCard } from "@/components/legal-tools/CaseDocumentPreviewCard";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface Props {
  clientId: string;
  lawyerId: string;
  onBack: () => void;
  isDemo?: boolean;
}

const formatTRY = (n: number) =>
  Number(n || 0).toLocaleString("tr-TR", { maximumFractionDigits: 0 }) + " ₺";

export const ClientFullDetailView = ({
  clientId,
  lawyerId,
  onBack,
  isDemo = false,
}: Props) => {
  const liveData = useClientFullDetails(clientId, lawyerId, !isDemo);
  const demoData = useMemo(
    () => (isDemo ? generateDemoClientFullDetails(clientId) : null),
    [isDemo, clientId],
  );
  const [newNote, setNewNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [hearingModalOpen, setHearingModalOpen] = useState(false);
  const [editingHearing, setEditingHearing] = useState<any>(null);
  const [demoApptOpen, setDemoApptOpen] = useState(false);
  const [casesStatusFilter, setCasesStatusFilter] = useState<string>("all");
  const [casesTypeFilter, setCasesTypeFilter] = useState<string>("all");
  const [casesSortBy, setCasesSortBy] = useState<"recent" | "status" | "type">("recent");

  const data: any =
    isDemo && demoData
      ? { ...liveData, ...demoData, loading: false, error: null, refetch: async () => {} }
      : liveData;

  const {
    client,
    appointments,
    paymentPlans,
    installments,
    caseFiles,
    caseFileSteps,
    documents,
    notes,
    receipts,
    hearings = [],
    sourceInfo = { source: "direct", listingId: null, listingTitle: null },
    kpis,
    loading,
  } = data;

  const deleteHearing = async (id: string) => {
    if (isDemo) { toast.info("Demo modunda silinemez"); return; }
    const { error } = await supabase.from("client_hearings" as any).delete().eq("id", id);
    if (error) { toast.error("Silinemedi"); return; }
    toast.success("Duruşma silindi");
    data.refetch();
  };

  const goToAvailability = async () => {
    // Demo modu: hızlı randevu oluşturma sihirbazı (Calendar → Saat → Tip → Onay)
    if (isDemo) {
      setDemoApptOpen(true);
      return;
    }
    // Canlı: Avukatın booking link'ini panoya kopyala + müsaitlik sekmesine geç
    try {
      const bookingUrl = `${window.location.origin}/avukatlar/${lawyerId}`;
      await navigator.clipboard.writeText(bookingUrl);
      toast.success("Randevu davet linki panoya kopyalandı", {
        description: `${client?.name || "Müvekkil"} e-posta veya WhatsApp ile bu linki gönderebilir.`,
      });
    } catch {
      toast.info("Müsaitlik sayfasına yönlendiriliyor");
    }
    window.dispatchEvent(new CustomEvent("switchTab", { detail: "availability" }));
  };

  // Find best appointment for messaging (latest confirmed + paid)
  const messagingAppointment = useMemo(
    () =>
      appointments.find(
        (a) => a.status === "confirmed" && a.payment_status === "paid",
      ) ||
      appointments.find((a) => a.status === "confirmed") ||
      null,
    [appointments],
  );

  const pieData = useMemo(
    () => [
      { name: "Ödenen", value: kpis.totalPaid, color: "hsl(var(--primary))" },
      {
        name: "Bekleyen",
        value: kpis.pendingPayment,
        color: "hsl(var(--muted-foreground))",
      },
    ],
    [kpis],
  );

  const saveNote = async () => {
    if (!newNote.trim()) return;
    if (isDemo) {
      toast.info("Demo modunda not kaydedilemez");
      setNewNote("");
      return;
    }
    setSavingNote(true);
    try {
      const { error } = await supabase.from("lawyer_client_notes").insert({
        lawyer_id: lawyerId,
        client_id: clientId,
        content: newNote.trim(),
      });
      if (error) throw error;
      toast.success("Not kaydedildi");
      setNewNote("");
      data.refetch();
    } catch (e: any) {
      toast.error("Not kaydedilemedi: " + (e?.message || ""));
    } finally {
      setSavingNote(false);
    }
  };

  const deleteNote = async (noteId: string) => {
    if (isDemo) return;
    const { error } = await supabase
      .from("lawyer_client_notes")
      .delete()
      .eq("id", noteId);
    if (error) {
      toast.error("Not silinemedi");
      return;
    }
    toast.success("Not silindi");
    data.refetch();
  };

  const downloadDocument = async (path: string, name: string) => {
    if (isDemo) {
      toast.info("Demo modunda dosya indirilemez");
      return;
    }
    const { data: blob, error } = await supabase.storage
      .from("shared-documents")
      .download(path);
    if (error) {
      toast.error("Dosya indirilemedi");
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading && !isDemo) {
    return <ListSkeleton count={4} />;
  }

  if (!client) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Müvekkil bulunamadı</p>
        <Button variant="outline" onClick={onBack} className="mt-4">
          <ArrowLeft className="h-4 w-4 mr-2" /> Geri Dön
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Sticky Header */}
      <div className="sticky top-0 z-20 -mx-2 px-2 py-3 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <Avatar className="h-12 w-12 ring-2 ring-primary/20">
              <AvatarImage
                src={`https://api.dicebear.com/7.x/initials/svg?seed=${client.name}`}
              />
              <AvatarFallback>
                {client.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()
                  .slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg md:text-xl font-bold truncate">
                  {client.name}
                </h2>
                {isDemo && (
                  <span className="text-[10px] text-charcoal font-medium">
                    (Demo)
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                <span className="flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  {client.email}
                  <CopyButton value={client.email} tooltipText="E-postayı kopyala" />
                </span>
                {client.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    {client.phone}
                    <CopyButton value={client.phone} tooltipText="Telefonu kopyala" />
                  </span>
                )}
              </div>
              {/* (dava türü rozetleri Genel Bakış altında bilet olarak gösterilir) */}
            </div>
          </div>

          {/* Quick actions */}
          <div className="flex items-center gap-2 flex-wrap">
            {client.phone && (
              <Button size="sm" variant="outline" asChild>
                <a href={`tel:${client.phone}`}>
                  <Phone className="h-3.5 w-3.5 mr-1" /> Ara
                </a>
              </Button>
            )}
            <Button size="sm" variant="outline" asChild>
              <a href={`mailto:${client.email}`}>
                <Mail className="h-3.5 w-3.5 mr-1" /> E-posta
              </a>
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Action Bar */}
      <QuickActionBar
        clientId={clientId}
        lawyerId={lawyerId}
        clientName={client.name}
        clientEmail={client.email}
        clientPhone={client.phone}
        caseFiles={caseFiles.map((cf: any) => ({ id: cf.id, title: cf.title }))}
        steps={caseFileSteps}
        hasOverdue={installments.some(
          (i: any) =>
            i.status !== "paid" &&
            i.status !== "cancelled" &&
            new Date(i.due_date) < new Date(new Date().toDateString()),
        )}
        hasPaymentPlan={(paymentPlans?.length ?? 0) > 0}
        pendingInstallmentsCount={
          installments.filter(
            (i: any) => i.status !== "paid" && i.status !== "cancelled",
          ).length
        }
        onUploaded={() => data.refetch?.()}
        isDemo={isDemo}
      />

      {/* KPI Bar */}
      <ClientKPIBar kpis={kpis} isDemo={isDemo} />

      {/* Tabs — sadeleştirilmiş 3 üst grup; alt sekmeler içeride çıkar */}
      <Tabs defaultValue="overview">
        {(() => {
          // Üst grup → alt sekmeler eşlemesi
          const groups: { id: "overview" | "matters" | "comms"; label: string; icon: JSX.Element; subs: { value: string; label: string; icon: JSX.Element }[] }[] = [
            { id: "overview", label: "Genel Bakış", icon: <Activity className="h-4 w-4 mr-1.5" />, subs: [] },
            { id: "matters", label: "Davalar & Belgeler", icon: <Briefcase className="h-4 w-4 mr-1.5" />, subs: [
              { value: "cases", label: "Davalar", icon: <Briefcase className="h-3.5 w-3.5 mr-1" /> },
              { value: "documents", label: "Belgeler", icon: <FileText className="h-3.5 w-3.5 mr-1" /> },
              { value: "notes", label: "Notlar", icon: <StickyNote className="h-3.5 w-3.5 mr-1" /> },
            ] },
            { id: "comms", label: "İletişim & Ödeme", icon: <CreditCard className="h-4 w-4 mr-1.5" />, subs: [
              { value: "messages", label: "Mesajlar", icon: <MessageSquare className="h-3.5 w-3.5 mr-1" /> },
              { value: "payments", label: "Ödemeler", icon: <CreditCard className="h-3.5 w-3.5 mr-1" /> },
            ] },
          ];
          return (
            <TabsList className="flex-wrap">
              {groups.map((g) => (
                <TabsTrigger key={g.id} value={g.subs[0]?.value || g.id}>
                  {g.icon} {g.label}
                </TabsTrigger>
              ))}
              {/* Alt sekmeler için ek tetikleyiciler — küçük secondary chip olarak görünür */}
              <span className="basis-full" />
              {groups.flatMap((g) => g.subs.length > 1 ? g.subs.map((s) => (
                <TabsTrigger key={s.value} value={s.value} className="text-xs h-7 opacity-80 data-[state=active]:opacity-100">
                  {s.icon} {s.label}
                </TabsTrigger>
              )) : [])}
            </TabsList>
          );
        })()}

        {/* GENEL BAKIŞ — Komut Merkezi */}
        <TabsContent value="overview" className="space-y-4 mt-4">
          {/* Blok 1 — Hızlı Bilgiler */}
          <Card className="bg-card/60 backdrop-blur-sm border-border/60">
            <CardContent className="p-4 space-y-4">
              {/* Dava biletleri (DB'den) */}
              {caseFiles.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    <Scale className="w-3.5 h-3.5" />
                    Aktif Dava Türleri
                    <Badge variant="outline" className="text-[10px] ml-1">{caseFiles.length}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {caseFiles.map((cf: any) => (
                      <div
                        key={cf.id}
                        className="group relative flex items-center gap-2.5 pl-3 pr-4 py-2 rounded-lg bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20 hover:border-primary/40 hover:shadow-md transition-all"
                        title={cf.title}
                      >
                        {/* Sol delik (bilet kenarı) */}
                        <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-background border border-primary/20" />
                        <Scale className="w-4 h-4 text-primary shrink-0" />
                        <div className="flex items-center gap-1.5 leading-tight">
                          <span className="text-sm font-semibold text-foreground">
                            {getCaseTypeLabel(cf.case_type)}
                          </span>
                          {cf.case_subtype && (
                            <>
                              <span className="text-primary/40">·</span>
                              <span className="text-sm text-primary font-medium">
                                {getCaseSubtypeLabel(cf.case_type, cf.case_subtype)}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Otomatik Belge Üretim Önizlemesi (her dava bileti için) */}
                  <div className="space-y-2 pt-2">
                    {caseFiles.map((cf: any) => (
                      <CaseDocumentPreviewCard
                        key={`docprev-${cf.id}`}
                        caseFile={{ id: cf.id, title: cf.title, case_type: cf.case_type, case_subtype: cf.case_subtype }}
                        clientId={clientId}
                        isDemo={isDemo}
                        onUpdated={() => data.refetch?.()}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <ClientSourceBadge source={sourceInfo.source} listingTitle={sourceInfo.listingTitle} />
                <Badge variant="outline" className="gap-1">
                  <Activity className="w-3 h-3" />
                  {kpis.totalAppointments} randevu ({kpis.pastAppointments} geçmiş · {kpis.upcomingAppointments} gelecek)
                </Badge>
                {kpis.firstContact && (
                  <Badge variant="outline" className="text-[11px]">
                    İlk: {format(parseISO(kpis.firstContact), "d MMM yyyy", { locale: tr })}
                  </Badge>
                )}
                {kpis.lastContact && (
                  <Badge variant="outline" className="text-[11px]">
                    Son: {format(parseISO(kpis.lastContact), "d MMM yyyy", { locale: tr })}
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" onClick={goToAvailability}>
                  <CalIcon className="w-4 h-4 mr-1.5" /> Yeni Randevu Oluştur
                </Button>
                <Button size="sm" variant="outline" onClick={() => { setEditingHearing(null); setHearingModalOpen(true); }}>
                  <Gavel className="w-4 h-4 mr-1.5" /> Duruşma Tarihi Ekle
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Blok 2 — Duruşma Dinleyici (açılır-kapanır, light) */}
          <CollapsibleHearingPanel caseFileId={caseFiles?.[0]?.id} />

          {/* Blok 3 — Yapılacaklar */}
          <UpcomingDeadlines appointments={appointments} hearings={hearings} />

          {/* Blok 3 — Finansal Şeffaflık + Aylık Grafik */}
          <FinancialTransparencyCard installments={installments} />
          <MonthlyPaymentChart installments={installments} isDemo={isDemo} />

          {/* Blok 4 — Duruşmalar + Belgeler (orta) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="bg-card/60 backdrop-blur-sm border-border/60">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Gavel className="w-4 h-4 text-primary" /> Duruşmalar
                  <Badge variant="outline" className="ml-auto text-[10px]">{hearings.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {hearings.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">Henüz duruşma eklenmemiş</p>
                ) : (
                  hearings.slice(0, 5).map((h: any) => (
                    <div key={h.id} className="flex items-center justify-between gap-2 p-2 rounded-md border border-border/40 hover:border-primary/30">
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{h.court_name || "Duruşma"}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {format(parseISO(h.hearing_date), "d MMM yyyy HH:mm", { locale: tr })}
                          {h.hearing_type && h.hearing_type !== "durusma" && ` · ${h.hearing_type}`}
                        </p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => { setEditingHearing(h); setHearingModalOpen(true); }}>
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => deleteHearing(h.id)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="bg-card/60 backdrop-blur-sm border-border/60">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <FileText className="w-4 h-4 text-primary" /> Belgeler & Transkriptler
                  <Badge variant="outline" className="ml-auto text-[10px]">{documents.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {documents.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">Henüz belge paylaşılmamış</p>
                ) : (
                  documents.slice(0, 3).map((d: any) => (
                    <div key={d.id} className="flex items-center gap-2 p-2 rounded-md border border-border/40">
                      <FileText className="w-4 h-4 text-primary shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">{d.file_name}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {(d.file_size / 1024).toFixed(0)} KB · {format(parseISO(d.created_at), "d MMM", { locale: tr })}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                {appointments.filter((a: any) => a.meet_link).length > 0 && (
                  <div className="text-[11px] text-muted-foreground border-t border-border/40 pt-2">
                    {appointments.filter((a: any) => a.meet_link).length} görüşme kaydı mevcut
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Blok 5 — Dava Dosyaları (özet + notlar + iş akışı) */}
          {caseFiles.length > 0 && (
            <Card className="bg-card/60 backdrop-blur-sm border-border/60">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Briefcase className="w-4 h-4 text-primary" /> Dava Dosyaları
                  <Badge variant="outline" className="ml-auto text-[10px]">
                    {caseFiles.length}
                  </Badge>
                </CardTitle>
                <CardDescription className="text-xs">
                  Her dosyanın özeti, genel notları ve iş akışı tek yerde
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {caseFiles.map((cf: any, idx: number) => (
                  <Collapsible key={cf.id} defaultOpen={idx === 0}>
                    <CollapsibleTrigger className="w-full flex items-center justify-between gap-2 p-3 rounded-lg border border-border/50 hover:border-primary/40 hover:bg-muted/40 transition-all group">
                      <div className="flex items-center gap-3 min-w-0 text-left">
                        <Scale className="w-4 h-4 text-primary shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">
                            {cf.title}
                          </p>
                          <div className="flex items-center gap-2 flex-wrap mt-0.5">
                            <p className="text-[11px] text-muted-foreground truncate">
                              {getCaseTypeLabel(cf.case_type)}
                              {cf.case_subtype &&
                                ` · ${getCaseSubtypeLabel(cf.case_type, cf.case_subtype)}`}
                              {cf.file_number && ` · ${cf.file_number}`}
                            </p>
                            <CaseDurationBadge createdAt={cf.created_at} />
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <AISummaryButton caseFileId={cf.id} isDemo={isDemo} />
                        <Badge variant="secondary" className="text-[10px]">
                          {cf.progress_percentage ?? 0}%
                        </Badge>
                        <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
                      </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="pt-3">
                      <div className="rounded-lg border border-border/40 bg-background/40 p-3">
                        <CaseFileDetail
                          caseFileId={cf.id}
                          clientName={client.name}
                          embedded
                          demoCaseFile={isDemo ? cf : undefined}
                        />
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Blok 6 — Son Aktiviteler (en altta) */}
          <ClientActivityTimeline
            appointments={appointments}
            installments={installments}
            steps={caseFileSteps}
            isDemo={isDemo}
          />
        </TabsContent>

        {/* DAVALAR & AŞAMA */}
        <TabsContent value="cases" className="space-y-3 mt-4">
          {appointments.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center">
                <Briefcase className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">
                  Bu müvekkille henüz randevunuz bulunmuyor
                </p>
              </CardContent>
            </Card>
          ) : (() => {
            const typeOptions = Array.from(new Set(
              appointments.map((a: any) => a.case_type || caseFiles[0]?.case_type).filter(Boolean)
            ));
            const statusOptions = Array.from(new Set(
              appointments.map((a: any) => a.workflow_status || a.status).filter(Boolean)
            ));
            const filtered = appointments.filter((a: any) => {
              if (casesStatusFilter !== "all" && (a.workflow_status || a.status) !== casesStatusFilter) return false;
              const t = a.case_type || caseFiles[0]?.case_type;
              if (casesTypeFilter !== "all" && t !== casesTypeFilter) return false;
              return true;
            });
            const sorted = [...filtered].sort((a: any, b: any) => {
              if (casesSortBy === "status") return String(a.workflow_status || a.status || "").localeCompare(String(b.workflow_status || b.status || ""));
              if (casesSortBy === "type") {
                const ta = a.case_type || caseFiles[0]?.case_type || "";
                const tb = b.case_type || caseFiles[0]?.case_type || "";
                return String(ta).localeCompare(String(tb));
              }
              // recent
              const da = new Date(a.appointment_date || a.created_at || 0).getTime();
              const db = new Date(b.appointment_date || b.created_at || 0).getTime();
              return db - da;
            });
            return (
              <>
                <Card className="bg-muted/30">
                  <CardContent className="p-3 flex flex-wrap items-center gap-2">
                    <span className="text-xs text-muted-foreground">Filtrele:</span>
                    <Select value={casesStatusFilter} onValueChange={setCasesStatusFilter}>
                      <SelectTrigger className="h-8 w-[160px] text-xs"><SelectValue placeholder="Durum" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tüm Durumlar</SelectItem>
                        {statusOptions.map((s: any) => (
                          <SelectItem key={String(s)} value={String(s)}>{String(s)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={casesTypeFilter} onValueChange={setCasesTypeFilter}>
                      <SelectTrigger className="h-8 w-[180px] text-xs"><SelectValue placeholder="Dosya Türü" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tüm Türler</SelectItem>
                        {typeOptions.map((t: any) => (
                          <SelectItem key={String(t)} value={String(t)}>{getCaseTypeLabel(String(t))}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <span className="text-xs text-muted-foreground ml-auto">Sırala:</span>
                    <Select value={casesSortBy} onValueChange={(v) => setCasesSortBy(v as any)}>
                      <SelectTrigger className="h-8 w-[150px] text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="recent">Güncellik</SelectItem>
                        <SelectItem value="status">Duruma göre</SelectItem>
                        <SelectItem value="type">Dosya türüne göre</SelectItem>
                      </SelectContent>
                    </Select>
                    <Badge variant="outline" className="text-[10px]">{sorted.length} / {appointments.length}</Badge>
                  </CardContent>
                </Card>
                {sorted.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-6">Filtreye uyan dava bulunamadı.</p>
                ) : sorted.map((apt: any) => {
                  const cf = caseFiles[0];
                  return (
                    <CaseStageCard
                      key={apt.id}
                      appointment={apt}
                      caseFile={cf}
                      steps={caseFileSteps}
                      isDemo={isDemo}
                    />
                  );
                })}
              </>
            );
          })()}
        </TabsContent>

        {/* ÖDEMELER */}
        <TabsContent value="payments" className="space-y-4 mt-4">
          <PaymentFlowInfo />
          {paymentPlans.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center">
                <CreditCard className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">
                  Henüz ödeme planı oluşturulmadı
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 space-y-3">
                {paymentPlans.map((p) => (
                  <PaymentPlanWidget
                    key={p.id}
                    plan={p}
                    installments={installments}
                    receipts={receipts}
                    isDemo={isDemo}
                  />
                ))}
              </div>
              <Card className="bg-card/60 backdrop-blur-sm border-border/60 h-fit">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Genel Özet</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={70}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {pieData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v: number) => formatTRY(v)} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="mt-2 space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                        Ödenen
                      </span>
                      <strong>{formatTRY(kpis.totalPaid)}</strong>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-muted-foreground" />
                        Bekleyen
                      </span>
                      <strong>{formatTRY(kpis.pendingPayment)}</strong>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* MESAJLAR */}
        <TabsContent value="messages" className="mt-4">
          {messagingAppointment && !isDemo ? (
            <SecureMessaging appointmentId={messagingAppointment.id} />
          ) : (
            <Card>
              <CardContent className="py-10 text-center">
                <Lock className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                <p className="text-sm font-medium">Mesajlaşma kilidi</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {isDemo
                    ? "Demo modunda mesajlaşma kullanılamaz"
                    : "Onaylı ve ödenmiş bir randevu olmadan mesajlaşma açılamaz"}
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* BELGELER */}
        <TabsContent value="documents" className="mt-4">
          <ClientDocumentsTab
            documents={documents}
            appointments={appointments}
            lawyerId={lawyerId}
            clientId={clientId}
            isDemo={isDemo}
            onChanged={() => data.refetch?.()}
            specialization={
              caseFiles[0]?.case_type
                ? getCaseTypeLabel(caseFiles[0].case_type)
                : null
            }
            subSpecialization={
              caseFiles[0]?.case_type && caseFiles[0]?.case_subtype
                ? getCaseSubtypeLabel(caseFiles[0].case_type, caseFiles[0].case_subtype)
                : null
            }
          />
        </TabsContent>

        {/* NOTLAR */}
        <TabsContent value="notes" className="mt-4 space-y-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Yeni Not Ekle</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Textarea
                placeholder="Müvekkille ilgili özel notunuz…"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                rows={3}
              />
              <div className="flex justify-end">
                <Button
                  onClick={saveNote}
                  disabled={!newNote.trim() || savingNote}
                  size="sm"
                >
                  <Save className="w-4 h-4 mr-1.5" />
                  {savingNote ? "Kaydediliyor…" : "Notu Kaydet"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {notes.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              Henüz not eklenmemiş
            </p>
          ) : (
            <div className="space-y-2">
              {notes.map((n) => (
                <Card key={n.id}>
                  <CardContent className="p-3 flex justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm whitespace-pre-wrap">{n.content}</p>
                      <p className="text-[11px] text-muted-foreground mt-1.5">
                        {format(parseISO(n.created_at), "d MMM yyyy HH:mm", {
                          locale: tr,
                        })}
                      </p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={() => deleteNote(n.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Duruşma ekle/düzenle modal */}
      <HearingDateModal
        open={hearingModalOpen}
        onClose={() => { setHearingModalOpen(false); setEditingHearing(null); }}
        onSaved={() => data.refetch()}
        clientId={clientId}
        lawyerId={lawyerId}
        initial={editingHearing}
        isDemo={isDemo}
      />

      {/* Demo modu için hızlı randevu sihirbazı */}
      <DemoAppointmentCreatorModal
        open={demoApptOpen}
        onClose={() => setDemoApptOpen(false)}
        clientName={client?.name || "Müvekkil"}
        clientEmail={client?.email || ""}
      />
    </div>
  );
};

export default ClientFullDetailView;
