import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MessageSquare, Calendar, Lock, ChevronRight, FileText, Video, Briefcase, Scale, Clock } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useTestMode, MOCK_LAWYER_APPOINTMENTS } from "@/contexts/TestModeContext";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import { SecureMessaging } from "./SecureMessaging";
import { DemoSecureMessaging } from "./DemoSecureMessaging";
import {
  MessagesSortFilterBar,
  applyMessageSortAndFilter,
  type SortKey,
  type FilterChip,
} from "./messages/MessagesSortFilterBar";

interface LawyerAppointment {
  id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: string;
  payment_status: string;
  consultation_type: string;
  client_id: string;
  specialization?: string;
  case_subject?: string;
  clients: { name?: string; email?: string } | null;
}

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");

export const LawyerMessagesPanel = () => {
  const { user } = useAuth();
  const { isTestMode } = useTestMode();
  const [appointments, setAppointments] = useState<LawyerAppointment[]>([]);
  const [selected, setSelected] = useState<LawyerAppointment | null>(null);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState<SortKey>("date_desc");
  const [filters, setFilters] = useState<Set<FilterChip>>(new Set());

  const toggleFilter = (chip: FilterChip) => {
    setFilters((prev) => {
      const next = new Set(prev);
      if (next.has(chip)) next.delete(chip); else next.add(chip);
      return next;
    });
  };

  useEffect(() => {
    if (isTestMode) {
      setAppointments(MOCK_LAWYER_APPOINTMENTS as unknown as LawyerAppointment[]);
      setLoading(false);
      return;
    }
    fetchAppointments();
  }, [user, isTestMode]);

  const fetchAppointments = async () => {
    if (!user) return;
    try {
      const { data: lawyer } = await supabase.from("lawyers").select("id").eq("user_id", user.id).maybeSingle();
      if (!lawyer) { setLoading(false); return; }
      const { data, error } = await supabase
        .from("appointments")
        .select(`*, clients (name, email)`)
        .eq("lawyer_id", lawyer.id)
        .order("appointment_date", { ascending: false });
      if (error) throw error;
      setAppointments((data || []) as any);
    } catch (e) {
      console.error(e);
      toast.error("Randevular yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const canMessage = (a: LawyerAppointment) =>
    a.status === "confirmed" || a.status === "completed" || a.payment_status === "deposit_paid" || a.payment_status === "completed";

  const statusConfig = (s: string) => ({
    pending: { color: "bg-charcoal/10 text-charcoal border-charcoal/30", label: "Bekliyor" },
    confirmed: { color: "bg-bordo/10 text-bordo border-bordo/30", label: "Onaylandı" },
    completed: { color: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30", label: "Tamamlandı" },
    cancelled: { color: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/30", label: "İptal" },
  } as Record<string, { color: string; label: string }>)[s] || { color: "bg-muted text-muted-foreground border-border", label: s };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (selected) {
    const clientName = selected.clients?.name || "Müvekkil";
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setSelected(null)}>← Geri</Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <Avatar className="h-11 w-11 ring-1 ring-border">
                <AvatarFallback className="bg-muted text-muted-foreground font-semibold text-sm">
                  {getInitials(clientName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold">{clientName}</h3>
                  <Badge variant="outline" className="text-[10px] h-5 border-border text-muted-foreground">Müvekkil</Badge>
                  {isTestMode && (
                    <Badge variant="outline" className="text-[10px] h-5 border-charcoal/40 text-charcoal">
                      DEMO
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {selected.specialization && <>{selected.specialization} · </>}
                  {selected.case_subject || format(parseISO(selected.appointment_date), "dd MMMM yyyy", { locale: tr })}
                </p>
              </div>
            </div>
          </div>
        </div>

        {isTestMode ? (
          <DemoSecureMessaging
            lawyerName={clientName}
            specialization={
              [selected.specialization, selected.case_subject].filter(Boolean).join(" · ") || "Müvekkil"
            }
            counterpartyRole="Müvekkil"
          />
        ) : (
          <SecureMessaging appointmentId={selected.id} />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Mesajlar & Belgeler</h2>
        <p className="text-muted-foreground text-sm">
          Müvekkillerinizle güvenli mesajlaşma ve belge paylaşımı
        </p>
      </div>

      {appointments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              Henüz aktif müvekkil görüşmeniz bulunmamaktadır.
            </p>
          </CardContent>
        </Card>
      ) : (() => {
        const enriched = appointments.map((a) => ({
          ...a,
          _name: a.clients?.name || "Müvekkil",
          _unread: (a as any).unread_count ?? 0,
          _hasFiles: ((a as any).attachment_count ?? 0) > 0,
          _isActive: a.status === "confirmed" || a.payment_status === "deposit_paid" || a.payment_status === "completed",
        }));
        const visible = applyMessageSortAndFilter(enriched as any, sort, filters);
        return (
          <div className="space-y-3">
            <MessagesSortFilterBar
              sort={sort}
              onSortChange={setSort}
              filters={filters}
              onToggleFilter={toggleFilter}
              onClearFilters={() => setFilters(new Set())}
              totalCount={appointments.length}
              visibleCount={visible.length}
            />
            <div className="grid gap-3">
              {visible.length === 0 && (
                <Card>
                  <CardContent className="py-8 text-center text-sm text-muted-foreground">
                    Filtrelere uyan görüşme yok.
                  </CardContent>
                </Card>
              )}
              {visible.map((apt) => {
            const name = apt.clients?.name || "Müvekkil";
            const enabled = canMessage(apt);
            const sc = statusConfig(apt.status);
            return (
              <Card
                key={apt.id}
                className={`group relative overflow-hidden border-border/60 bg-card/70 backdrop-blur-sm transition-all duration-200 ${
                  enabled
                    ? "cursor-pointer hover:border-primary/40 hover:shadow-md hover:-translate-y-0.5"
                    : "opacity-60"
                }`}
                onClick={() => enabled && setSelected(apt)}
              >
                {/* subtle left accent */}
                <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-gradient-to-b from-primary/40 via-primary/10 to-transparent opacity-70" />

                <CardContent className="p-4 pl-5">
                  <div className="flex items-start gap-4">
                    {/* Muted, professional avatar */}
                    <Avatar className="h-12 w-12 ring-1 ring-border flex-shrink-0">
                      <AvatarFallback className="bg-muted text-muted-foreground font-semibold text-sm tracking-wide">
                        {getInitials(name)}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      {/* Name row */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold truncate text-foreground">{name}</h3>
                        <Badge variant="outline" className="text-[10px] h-4 px-1.5 border-border/60 text-muted-foreground font-normal">
                          Müvekkil
                        </Badge>
                        {isTestMode && (
                          <Badge variant="outline" className="text-[10px] h-4 px-1.5 border-charcoal/40 text-charcoal font-normal">
                            DEMO
                          </Badge>
                        )}
                      </div>

                      {/* Specialization + case subject */}
                      <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                        {apt.specialization && (
                          <Badge variant="secondary" className="text-[10px] h-5 px-2 font-medium gap-1 bg-secondary/60">
                            <Scale className="h-2.5 w-2.5" />
                            {apt.specialization}
                          </Badge>
                        )}
                        {apt.case_subject && (
                          <Badge variant="outline" className="text-[10px] h-5 px-2 font-normal gap-1 border-border/60">
                            <Briefcase className="h-2.5 w-2.5" />
                            {apt.case_subject}
                          </Badge>
                        )}
                      </div>

                      {/* Date / time */}
                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {format(parseISO(apt.appointment_date), "dd MMM yyyy", { locale: tr })}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {apt.start_time?.slice(0, 5)} – {apt.end_time?.slice(0, 5)}
                        </span>
                      </div>
                    </div>

                    {/* Right-side meta */}
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <Badge variant="outline" className={`${sc.color} text-[10px] h-5`}>
                        {sc.label}
                      </Badge>
                      {!enabled ? (
                        <div className="flex items-center gap-1 text-muted-foreground text-xs">
                          <Lock className="h-3 w-3" />
                          Onay bekleniyor
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span className="hidden md:flex items-center gap-1 text-[10px] text-muted-foreground">
                            <MessageSquare className="h-3 w-3" /> Mesaj
                          </span>
                          <span className="hidden md:flex items-center gap-1 text-[10px] text-muted-foreground">
                            <FileText className="h-3 w-3" /> Belge
                          </span>
                          {apt.consultation_type === "online" && (
                            <span className="hidden md:flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400">
                              <Video className="h-3 w-3" /> Video
                            </span>
                          )}
                          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default LawyerMessagesPanel;
