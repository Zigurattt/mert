import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useTestMode } from "@/contexts/TestModeContext";
import { generateDemoLawyerClients } from "@/utils/demoDataGenerator";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import { Search, Users, Calendar, FileText, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { NotificationButton } from "@/components/ui/notification-button";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { StaggerList } from "@/components/ui/stagger-list";

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  appointmentCount: number;
  lastAppointment: string | null;
  totalPaid: number;
  unreadMessageCount: number;
}

interface LawyerClientsGridProps {
  lawyerId: string;
  onSelectClient: (clientId: string) => void;
}

export const LawyerClientsGrid = ({ lawyerId, onSelectClient }: LawyerClientsGridProps) => {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});

  const { isTestMode } = useTestMode();

  useEffect(() => {
    if (isTestMode) {
      const demoClients = generateDemoLawyerClients();
      setClients(demoClients as any);
      setLoading(false);
      return;
    }
    fetchClients();
  }, [lawyerId, isTestMode]);

  useEffect(() => {
    if (clients.length > 0 && user) {
      fetchUnreadCounts();
      
      // Subscribe to new messages
      const channel = supabase
        .channel('client-messages')
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'messages' },
          () => {
            fetchUnreadCounts();
          }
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
      // Her müvekkil için randevuları al
      const clientIds = clients.map(c => c.id);
      
      const { data: appointments } = await supabase
        .from("appointments")
        .select("id, client_id")
        .eq("lawyer_id", lawyerId)
        .in("client_id", clientIds);
      
      if (!appointments || appointments.length === 0) return;
      
      const appointmentIds = appointments.map(a => a.id);
      
      // Okunmamış mesajları say
      const { data: unreadMessages } = await supabase
        .from("messages")
        .select("id, appointment_id")
        .in("appointment_id", appointmentIds)
        .neq("sender_id", user.id)
        .eq("is_read", false);
      
      if (!unreadMessages) return;
      
      // Her müvekkil için okunmamış mesaj sayısını hesapla
      const counts: Record<string, number> = {};
      unreadMessages.forEach(msg => {
        const apt = appointments.find(a => a.id === msg.appointment_id);
        if (apt) {
          counts[apt.client_id] = (counts[apt.client_id] || 0) + 1;
        }
      });
      
      setUnreadCounts(counts);
    } catch (error) {
      console.error("Error fetching unread counts:", error);
    }
  }, [user, clients, lawyerId]);

  const fetchClients = async () => {
    if (!lawyerId) return;

    try {
      // 1) Müvekkilleri appointments üzerinden topla
      const { data: appointments, error } = await supabase
        .from("appointments")
        .select(`
          id,
          client_id,
          appointment_date,
          price,
          payment_status,
          status,
          clients (
            id,
            name,
            email,
            phone
          )
        `)
        .eq("lawyer_id", lawyerId)
        .order("appointment_date", { ascending: false });

      if (error) throw error;

      const clientMap = new Map<string, Client>();

      appointments?.forEach((apt: any) => {
        if (!apt.clients) return;

        const clientId = apt.clients.id;
        const existing = clientMap.get(clientId);

        if (existing) {
          existing.appointmentCount++;
          if (apt.payment_status === "paid") {
            existing.totalPaid += Number(apt.price) || 0;
          }
        } else {
          clientMap.set(clientId, {
            id: apt.clients.id,
            name: apt.clients.name || "İsimsiz",
            email: apt.clients.email || "",
            phone: apt.clients.phone,
            appointmentCount: 1,
            lastAppointment: apt.appointment_date,
            totalPaid: apt.payment_status === "paid" ? Number(apt.price) || 0 : 0,
            unreadMessageCount: 0,
          });
        }
      });

      // 2) Eşleşme kodu/davet üzerinden bağlanmış ama henüz randevusu olmayan müvekkilleri ekle
      const { data: pairings } = await supabase
        .from("lawyer_client_pairings")
        .select("client_id, clients ( id, name, email, phone )")
        .eq("lawyer_id", lawyerId)
        .eq("status", "active");

      pairings?.forEach((p: any) => {
        if (!p.clients) return;
        const cid = p.clients.id;
        if (clientMap.has(cid)) return; // appointments üzerinden zaten geldi
        clientMap.set(cid, {
          id: cid,
          name: p.clients.name || "İsimsiz",
          email: p.clients.email || "",
          phone: p.clients.phone,
          appointmentCount: 0,
          lastAppointment: null,
          totalPaid: 0,
          unreadMessageCount: 0,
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

  const filteredClients = clients.filter(
    (client) =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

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

      {/* Clients Grid */}
      {filteredClients.length === 0 ? (
        <EmptyState
          icon={Users}
          title={searchTerm ? "Sonuç bulunamadı" : "Henüz müvekkiliniz yok"}
          description={
            searchTerm
              ? "Arama kriterlerine uygun müvekkil bulunamadı. Farklı bir arama deneyin."
              : "Onaylanmış randevular sonrası müvekkilleriniz burada görünecek."
          }
        />
      ) : (
        <StaggerList className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClients.map((client) => (
            <Card
              key={client.id}
              className="cursor-pointer hover:shadow-md hover:border-primary/40 transition-all duration-200 hover:scale-[1.01] relative"
              onClick={() => onSelectClient(client.id)}
            >
              {/* Okunmamış mesaj badge - sağ üst köşe */}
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
              
              <CardContent className="p-6">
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
                    <h3 className="font-semibold text-foreground truncate">
                      {client.name}
                    </h3>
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
                    <Badge variant="secondary" className="text-xs">
                      Aktif
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </StaggerList>
      )}
    </div>
  );
};

export default LawyerClientsGrid;
