import { useState, useEffect, useCallback, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useTestMode } from "@/contexts/TestModeContext";
import { generateDemoLawyerClients } from "@/utils/demoDataGenerator";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import {
  Search,
  Users,
  Calendar,
  FileText,
  MessageSquare,
  Sparkles,
  KeyRound,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { NotificationButton } from "@/components/ui/notification-button";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { StaggerList } from "@/components/ui/stagger-list";
import { cn } from "@/lib/utils";

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  appointmentCount: number;
  lastAppointment: string | null;
  totalPaid: number;
  unreadMessageCount: number;
  /** True when client is connected only via pairing code/invite (no appointment yet) */
  pairedOnly: boolean;
  /** ISO date when pairing was established (for sorting fresh pairings) */
  pairedAt: string | null;
  pairedVia?: "code" | "invite_referral" | null;
}

type FilterMode = "all" | "new_pairings" | "with_history";

interface LawyerClientsGridProps {
  lawyerId: string;
  onSelectClient: (clientId: string) => void;
}

export const LawyerClientsGrid = ({ lawyerId, onSelectClient }: LawyerClientsGridProps) => {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(() => {
    try { return sessionStorage.getItem("lawyer:clientsGrid:search") || ""; } catch { return ""; }
  });
  const [filterMode, setFilterMode] = useState<FilterMode>(() => {
    try { return (sessionStorage.getItem("lawyer:clientsGrid:filter") as FilterMode) || "all"; } catch { return "all"; }
  });
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});

  useEffect(() => { try { sessionStorage.setItem("lawyer:clientsGrid:search", searchTerm); } catch {} }, [searchTerm]);
  useEffect(() => { try { sessionStorage.setItem("lawyer:clientsGrid:filter", filterMode); } catch {} }, [filterMode]);

  const { isTestMode } = useTestMode();

  useEffect(() => {
    if (isTestMode) {
      const demoClients = generateDemoLawyerClients();
      setClients(
        (demoClients as any[]).map((c) => ({
          ...c,
          pairedOnly: false,
          pairedAt: null,
          pairedVia: null,
        })),
      );
      setLoading(false);
      return;
    }
    fetchClients();
  }, [lawyerId, isTestMode]);

  useEffect(() => {
    if (clients.length > 0 && user) {
      fetchUnreadCounts();

      const channel = supabase
        .channel("client-messages")
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "messages" },
          () => fetchUnreadCounts(),
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [clients, user]);

  const fetchUnreadCounts = useCallback(async () => {
    if (!user || clients.length === 0) return;
    try {
      const clientIds = clients.map((c) => c.id);
      const { data: appointments } = await supabase
        .from("appointments")
        .select("id, client_id")
        .eq("lawyer_id", lawyerId)
        .in("client_id", clientIds);
      if (!appointments || appointments.length === 0) return;
      const appointmentIds = appointments.map((a) => a.id);
      const { data: unreadMessages } = await supabase
        .from("messages")
        .select("id, appointment_id")
        .in("appointment_id", appointmentIds)
        .neq("sender_id", user.id)
        .eq("is_read", false);
      if (!unreadMessages) return;
      const counts: Record<string, number> = {};
      unreadMessages.forEach((msg) => {
        const apt = appointments.find((a) => a.id === msg.appointment_id);
        if (apt) counts[apt.client_id] = (counts[apt.client_id] || 0) + 1;
      });
      setUnreadCounts(counts);
    } catch (error) {
      console.error("Error fetching unread counts:", error);
    }
  }, [user, clients, lawyerId]);

  const fetchClients = async () => {
    if (!lawyerId) return;
    try {
      // 1) Appointments-based clients
      const { data: appointments, error } = await supabase
        .from("appointments")
        .select(`
          id,
          client_id,
          appointment_date,
          price,
          payment_status,
          status,
          clients ( id, name, email, phone )
        `)
        .eq("lawyer_id", lawyerId)
        .order("appointment_date", { ascending: false });
      if (error) throw error;

      const clientMap = new Map<string, Client>();

      appointments?.forEach((apt: any) => {
        if (!apt.clients) return;
        const cid = apt.clients.id;
        const existing = clientMap.get(cid);
        if (existing) {
          existing.appointmentCount++;
          if (apt.payment_status === "paid") {
            existing.totalPaid += Number(apt.price) || 0;
          }
        } else {
          clientMap.set(cid, {
            id: cid,
            name: apt.clients.name || "İsimsiz",
            email: apt.clients.email || "",
            phone: apt.clients.phone,
            appointmentCount: 1,
            lastAppointment: apt.appointment_date,
            totalPaid: apt.payment_status === "paid" ? Number(apt.price) || 0 : 0,
            unreadMessageCount: 0,
            pairedOnly: false,
            pairedAt: null,
            pairedVia: null,
          });
        }
      });

      // 2) Pairings (code / invite) — may not have any appointment yet
      const { data: pairings } = await supabase
        .from("lawyer_client_pairings")
        .select("client_id, paired_at, paired_via, clients ( id, name, email, phone )")
        .eq("lawyer_id", lawyerId)
        .eq("status", "active")
        .order("paired_at", { ascending: false });

      pairings?.forEach((p: any) => {
        if (!p.clients) return;
        const cid = p.clients.id;
        const existing = clientMap.get(cid);
        if (existing) {
          // Already in map (has appointments) — annotate pairing metadata only.
          existing.pairedAt = p.paired_at;
          existing.pairedVia = p.paired_via;
          return;
        }
        clientMap.set(cid, {
          id: cid,
          name: p.clients.name || "İsimsiz",
          email: p.clients.email || "",
          phone: p.clients.phone,
          appointmentCount: 0,
          lastAppointment: null,
          totalPaid: 0,
          unreadMessageCount: 0,
          pairedOnly: true,
          pairedAt: p.paired_at,
          pairedVia: p.paired_via,
        });
      });

      setClients(Array.from(clientMap.values()));
    } catch (error: any) {
      console.error("Error fetching clients:", error);
      const details = error?.message ? `: ${error.message}` : "";
      toast.error(`Müvekkilleriniz yüklenirken hata oluştu${details}`);
    } finally {
      setLoading(false);
    }
  };

  // Sort: paired-only (newest first) → recent appointment activity → name.
  const sortedClients = useMemo(() => {
    const arr = [...clients];
    arr.sort((a, b) => {
      // Paired-only with most recent pairing comes first
      if (a.pairedOnly && !b.pairedOnly) return -1;
      if (!a.pairedOnly && b.pairedOnly) return 1;
      if (a.pairedOnly && b.pairedOnly) {
        return (
          new Date(b.pairedAt ?? 0).getTime() -
          new Date(a.pairedAt ?? 0).getTime()
        );
      }
      // Both have appointments → most recent first
      const da = a.lastAppointment ? new Date(a.lastAppointment).getTime() : 0;
      const db = b.lastAppointment ? new Date(b.lastAppointment).getTime() : 0;
      if (da !== db) return db - da;
      return a.name.localeCompare(b.name, "tr");
    });
    return arr;
  }, [clients]);

  const newPairingsCount = useMemo(
    () => sortedClients.filter((c) => c.pairedOnly).length,
    [sortedClients],
  );

  const filteredClients = sortedClients.filter((client) => {
    if (
      searchTerm &&
      !client.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !client.email.toLowerCase().includes(searchTerm.toLowerCase())
    ) {
      return false;
    }
    if (filterMode === "new_pairings") return client.pairedOnly;
    if (filterMode === "with_history") return !client.pairedOnly;
    return true;
  });

  if (loading) {
    return (
      <div className="space-y-4">
        <PageHeader title="Müvekkillerim" icon={<Users className="h-4 w-4" />} />
        <ListSkeleton count={6} variant="grid" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Müvekkillerim"
        description="Tüm müvekkillerinizi tek panelden yönetin"
        icon={<Users className="h-4 w-4" />}
        count={clients.length}
        countLabel="müvekkil"
        actions={
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Müvekkil ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-9"
            />
          </div>
        }
      />

      {/* Filter pills */}
      <div className="flex flex-wrap items-center gap-2">
        <FilterPill
          active={filterMode === "all"}
          onClick={() => setFilterMode("all")}
        >
          Tümü
          <span className="ml-1.5 rounded-full bg-foreground/10 px-1.5 text-[10px] font-semibold">
            {sortedClients.length}
          </span>
        </FilterPill>
        <FilterPill
          active={filterMode === "new_pairings"}
          onClick={() => setFilterMode("new_pairings")}
          accent="bordo"
        >
          <Sparkles className="mr-1 h-3 w-3" />
          Yeni Eşleşmeler
          <span
            className={cn(
              "ml-1.5 rounded-full px-1.5 text-[10px] font-semibold",
              newPairingsCount > 0
                ? "bg-bordo/15 text-bordo"
                : "bg-foreground/10",
            )}
          >
            {newPairingsCount}
          </span>
        </FilterPill>
        <FilterPill
          active={filterMode === "with_history"}
          onClick={() => setFilterMode("with_history")}
        >
          Geçmişi Olanlar
          <span className="ml-1.5 rounded-full bg-foreground/10 px-1.5 text-[10px] font-semibold">
            {sortedClients.filter((c) => !c.pairedOnly).length}
          </span>
        </FilterPill>
      </div>

      {/* Clients Grid */}
      {filteredClients.length === 0 ? (
        <EmptyState
          icon={Users}
          title={searchTerm ? "Sonuç bulunamadı" : "Henüz müvekkiliniz yok"}
          description={
            searchTerm
              ? "Arama kriterlerine uygun müvekkil bulunamadı. Farklı bir arama deneyin."
              : "Eşleşme kodunuzu paylaşın ya da müvekkilinizin kodunu girerek panelinize ekleyin."
          }
        />
      ) : (
        <StaggerList className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClients.map((client) => {
            let lastSelected: string | null = null;
            try { lastSelected = sessionStorage.getItem("lawyer:lastSelectedClientId"); } catch {}
            const isLast = lastSelected === client.id;
            return (
            <Card
              key={client.id}
              data-client-id={client.id}
              ref={isLast ? (el) => { el?.scrollIntoView({ behavior: "smooth", block: "center" }); try { sessionStorage.removeItem("lawyer:lastSelectedClientId"); } catch {} } : undefined}
              className={cn(
                "cursor-pointer hover:shadow-md hover:border-primary/40 transition-all duration-200 hover:scale-[1.01] relative",
                client.pairedOnly && "border-bordo/30 bg-gradient-to-br from-card via-card to-bordo/5 ring-1 ring-bordo/10",
                isLast && "ring-2 ring-primary/60",
              )}
              onClick={() => { try { sessionStorage.setItem("lawyer:lastSelectedClientId", client.id); } catch {} ; onSelectClient(client.id); }}
            >
              {/* Top-right unread bubble */}
              {(unreadCounts[client.id] || 0) > 0 && (
                <div className="absolute -top-2 -right-2 z-10">
                  <NotificationButton
                    count={unreadCounts[client.id]}
                    icon={<MessageSquare className="w-4 h-4" />}
                    size="sm"
                    className="pointer-events-none bg-primary/10"
                  />
                </div>
              )}

              {/* "New pairing" ribbon */}
              {client.pairedOnly && (
                <div className="absolute top-2 left-2 z-10">
                  <span className="inline-flex items-center gap-1 rounded-full border border-bordo/30 bg-bordo/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-bordo">
                    <KeyRound className="h-2.5 w-2.5" />
                    Yeni Eşleşme
                  </span>
                </div>
              )}

              <CardContent className={cn("p-6", client.pairedOnly && "pt-9")}>
                <div className="flex items-start gap-4">
                  <Avatar className="h-14 w-14 ring-2 ring-primary/10">
                    <AvatarImage
                      src={`https://api.dicebear.com/7.x/initials/svg?seed=${client.name}`}
                    />
                    <AvatarFallback>
                      {client.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-foreground truncate">
                        {client.name}
                      </h3>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onSelectClient(client.id); }}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                        title="360° Müvekkil Görünümü"
                      >
                        360°
                        <ArrowRight className="h-2.5 w-2.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <span className="truncate">{client.email}</span>
                      <CopyButton value={client.email} tooltipText="E-postayı kopyala" />
                    </div>
                    {client.phone && (
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <span>{client.phone}</span>
                        <CopyButton value={client.phone} tooltipText="Telefonu kopyala" />
                      </div>
                    )}
                    {client.pairedOnly && client.pairedAt && (
                      <p className="mt-1 text-[11px] text-bordo">
                        Eşleşme:{" "}
                        {new Date(client.pairedAt).toLocaleDateString("tr-TR")}
                        {client.pairedVia === "invite_referral" && " · Davet linki"}
                        {client.pairedVia === "code" && " · Kod ile"}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="flex items-center justify-center gap-1 text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span className="text-xs">Randevu</span>
                    </div>
                    <p className="font-semibold">{client.appointmentCount}</p>
                  </div>
                  <div>
                    <div className="flex items-center justify-center gap-1 text-muted-foreground">
                      <FileText className="h-3 w-3" />
                      <span className="text-xs">Ödeme</span>
                    </div>
                    <p className="font-semibold text-primary">
                      {client.totalPaid.toLocaleString("tr-TR")}₺
                    </p>
                  </div>
                  <div>
                    <Badge
                      variant="secondary"
                      className={cn(
                        "text-xs",
                        client.pairedOnly && "bg-bordo/15 text-bordo",
                      )}
                    >
                      {client.pairedOnly ? "İlk Görüşme Bekleniyor" : "Aktif"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
            );
          })}
        </StaggerList>
      )}
    </div>
  );
};

interface FilterPillProps {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  accent?: "default" | "bordo";
}

const FilterPill = ({ active, onClick, children, accent = "default" }: FilterPillProps) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium transition-colors",
      active
        ? accent === "bordo"
          ? "border-bordo bg-bordo text-bordo-foreground"
          : "border-foreground bg-foreground text-background"
        : "border-foreground/15 bg-background text-foreground hover:bg-foreground/5",
    )}
  >
    {children}
  </button>
);

export default LawyerClientsGrid;
