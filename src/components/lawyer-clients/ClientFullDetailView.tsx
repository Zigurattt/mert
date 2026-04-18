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
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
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
import { SecureMessaging } from "@/components/SecureMessaging";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { generateDemoClientFullDetails } from "@/utils/demoDataGenerator";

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
    kpis,
    loading,
  } = data;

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

  const monthlyPayments = useMemo(() => {
    const map = new Map<string, number>();
    installments
      .filter((i) => i.status === "paid" && i.paid_at)
      .forEach((i) => {
        const m = format(parseISO(i.paid_at!), "MMM yy", { locale: tr });
        map.set(m, (map.get(m) || 0) + Number(i.grand_total ?? i.amount ?? 0));
      });
    return Array.from(map.entries())
      .slice(-6)
      .map(([month, amount]) => ({ month, amount }));
  }, [installments]);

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
                  <span className="text-[10px] text-amber-500 font-medium">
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

      {/* KPI Bar */}
      <ClientKPIBar kpis={kpis} isDemo={isDemo} />

      {/* Tabs */}
      <Tabs defaultValue="overview">
        <TabsList className="flex-wrap">
          <TabsTrigger value="overview">
            <Activity className="h-4 w-4 mr-1.5" /> Genel Bakış
          </TabsTrigger>
          <TabsTrigger value="cases">
            <Briefcase className="h-4 w-4 mr-1.5" /> Davalar & Aşama
          </TabsTrigger>
          <TabsTrigger value="payments">
            <CreditCard className="h-4 w-4 mr-1.5" /> Ödemeler
          </TabsTrigger>
          <TabsTrigger value="messages">
            <MessageSquare className="h-4 w-4 mr-1.5" /> Mesajlar
          </TabsTrigger>
          <TabsTrigger value="documents">
            <FileText className="h-4 w-4 mr-1.5" /> Belgeler
          </TabsTrigger>
          <TabsTrigger value="notes">
            <StickyNote className="h-4 w-4 mr-1.5" /> Notlar
          </TabsTrigger>
        </TabsList>

        {/* GENEL BAKIŞ */}
        <TabsContent value="overview" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ClientActivityTimeline
              appointments={appointments}
              installments={installments}
              steps={caseFileSteps}
              isDemo={isDemo}
            />
            <Card className="bg-card/60 backdrop-blur-sm border-border/60">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <PieIcon className="w-4 h-4 text-primary" /> Aylık Ödeme Dağılımı
                </CardTitle>
              </CardHeader>
              <CardContent>
                {monthlyPayments.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    Ödeme verisi yok
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={monthlyPayments}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: 8,
                          fontSize: 12,
                        }}
                        formatter={(v: number) => formatTRY(v)}
                      />
                      <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>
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
          ) : (
            appointments.map((apt) => {
              const cf = caseFiles[0]; // basit eşleştirme — geliştirilebilir
              return (
                <CaseStageCard
                  key={apt.id}
                  appointment={apt}
                  caseFile={cf}
                  steps={caseFileSteps}
                  isDemo={isDemo}
                />
              );
            })
          )}
        </TabsContent>

        {/* ÖDEMELER */}
        <TabsContent value="payments" className="space-y-4 mt-4">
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
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Paylaşılan Belgeler</CardTitle>
              <CardDescription>
                {documents.length} dosya · UYAP ve müvekkil yüklemeleri
              </CardDescription>
            </CardHeader>
            <CardContent>
              {documents.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">
                  Henüz belge paylaşılmamış
                </p>
              ) : (
                <div className="space-y-2">
                  {documents.map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center justify-between gap-3 p-2 rounded-md border border-border/50 hover:border-primary/30"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-primary shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">
                            {d.file_name}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {(d.file_size / 1024).toFixed(1)} KB •{" "}
                            {format(parseISO(d.created_at), "d MMM yyyy", {
                              locale: tr,
                            })}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7"
                        onClick={() => downloadDocument(d.file_path, d.file_name)}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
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
    </div>
  );
};

export default ClientFullDetailView;
