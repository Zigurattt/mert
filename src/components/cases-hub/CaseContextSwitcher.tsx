import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Briefcase, Users, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

export interface CaseOption {
  id: string;
  label: string;
  counterparty: string;
  status: string;
}

interface Props {
  viewerRole: "lawyer" | "client";
  value: string | "all" | null;
  onChange: (appointmentId: string | "all") => void;
}

/**
 * Top-of-hub selector. Loads the current user's active appointments and lets
 * them pick which case/dossier the hub tabs (hearings/tasks/notes/timeline)
 * operate on. "Tüm davalar" = no filter.
 */
export const CaseContextSwitcher = ({ viewerRole, value, onChange }: Props) => {
  const { user } = useAuth();
  const [options, setOptions] = useState<CaseOption[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!user?.id) return;
      setLoading(true);
      try {
        // Find lawyer/client row for current user
        const [lRes, cRes] = await Promise.all([
          supabase.from("lawyers").select("id").eq("user_id", user.id).maybeSingle(),
          supabase.from("clients").select("id").eq("user_id", user.id).maybeSingle(),
        ]);
        const lawyerId = lRes.data?.id;
        const clientId = cRes.data?.id;

        let q = supabase
          .from("appointments")
          .select("id, status, lawyer_id, client_id, scheduled_at, service_type")
          .in("status", ["pending", "confirmed", "active", "completed", "in_progress"]) as any;

        if (viewerRole === "lawyer" && lawyerId) q = q.eq("lawyer_id", lawyerId);
        else if (viewerRole === "client" && clientId) q = q.eq("client_id", clientId);
        else {
          if (!cancelled) setOptions([]);
          return;
        }

        const { data, error } = await q.order("scheduled_at", { ascending: false }).limit(50);
        if (error) throw error;

        // Resolve counterparty display name (best-effort)
        const lawyerIds = Array.from(
          new Set((data ?? []).map((a: any) => a.lawyer_id).filter(Boolean) as string[]),
        );
        const clientIds = Array.from(
          new Set((data ?? []).map((a: any) => a.client_id).filter(Boolean) as string[]),
        );
        const [lwData, clData] = await Promise.all([
          lawyerIds.length
            ? supabase.from("lawyers").select("id, name").in("id", lawyerIds)
            : Promise.resolve({ data: [] as any[] }),
          clientIds.length
            ? supabase.from("clients").select("id, full_name").in("id", clientIds)
            : Promise.resolve({ data: [] as any[] }),
        ]);
        const lwMap = new Map((lwData.data ?? []).map((r: any) => [r.id, r.name]));
        const clMap = new Map((clData.data ?? []).map((r: any) => [r.id, r.full_name]));

        const opts: CaseOption[] = (data ?? []).map((a: any) => ({
          id: a.id,
          label:
            (a.service_type && a.service_type.length < 60 ? a.service_type : "Dava/Danışmanlık") +
            (a.scheduled_at
              ? " · " + new Date(a.scheduled_at).toLocaleDateString("tr-TR")
              : ""),
          counterparty:
            viewerRole === "lawyer"
              ? clMap.get(a.client_id) ?? "Müvekkil"
              : lwMap.get(a.lawyer_id) ?? "Avukat",
          status: a.status,
        }));

        if (!cancelled) setOptions(opts);
      } catch (e) {
        if (!cancelled) setOptions([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [user?.id, viewerRole]);

  const current = useMemo(
    () => options.find((o) => o.id === value),
    [options, value],
  );

  return (
    <Card className="p-3 flex items-center gap-3 flex-wrap">
      <Briefcase className="w-4 h-4 text-primary shrink-0" />
      <div className="flex flex-col">
        <span className="text-[11px] text-muted-foreground leading-none">Aktif Dava Bağlamı</span>
        <span className="text-xs font-medium">
          {value === "all"
            ? "Tüm davalar"
            : current
              ? current.label
              : "Dava seçilmedi"}
        </span>
      </div>

      <div className="ml-auto flex items-center gap-2">
        {loading && <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />}
        <Select
          value={value ?? "all"}
          onValueChange={(v) => onChange(v as any)}
        >
          <SelectTrigger className="h-9 min-w-[260px]">
            <SelectValue placeholder="Dava seçin…" />
          </SelectTrigger>
          <SelectContent className="max-h-80">
            <SelectItem value="all">Tüm davalar (özet)</SelectItem>
            {options.map((o) => (
              <SelectItem key={o.id} value={o.id}>
                <div className="flex items-center gap-2">
                  <Users className="w-3 h-3 text-muted-foreground" />
                  <span className="truncate max-w-[260px]">{o.label}</span>
                  <Badge variant="outline" className="text-[10px]">
                    {o.counterparty}
                  </Badge>
                </div>
              </SelectItem>
            ))}
            {options.length === 0 && !loading && (
              <div className="px-2 py-1.5 text-xs text-muted-foreground">
                Aktif randevu bulunamadı
              </div>
            )}
          </SelectContent>
        </Select>
      </div>
    </Card>
  );
};

export default CaseContextSwitcher;
