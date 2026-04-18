import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  AlertTriangle,
  Briefcase,
  CreditCard,
  ChevronRight,
  Calendar,
  Users,
} from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

interface GroupItem {
  client: { id: string; name: string; email: string; phone: string | null };
  items: any[];
  activeCount: number;
  urgentCount: number;
  paidCount: number;
  totalValue: number;
  lastUpdate: number;
  primary: any;
}

interface Props {
  groups: GroupItem[];
  search: string;
  onSearch: (v: string) => void;
  sort: "recent" | "urgency" | "value";
  onSort: (s: "recent" | "urgency" | "value") => void;
  onOpen: (clientId: string) => void;
  isDemo?: boolean;
}

const STATUS_LABEL: Record<string, string> = {
  deposit_pending: "Depozito",
  awaiting_lawyer_response: "Yanıt Bekleniyor",
  awaiting_payment_plan: "Ödeme Planı",
  awaiting_payment_plan_acceptance: "Plan Onayı",
  awaiting_payment_plan_revision: "Plan Düzeltme",
  awaiting_remaining_payment: "Kalan Ödeme",
  awaiting_documents: "Belge Yükleme",
  awaiting_admin_approval: "Admin Onayı",
  awaiting_document_correction: "Belge Düzeltme",
  completed: "Tamamlandı",
  cancelled: "İptal",
};

const formatTRY = (n: number) =>
  Number(n || 0).toLocaleString("tr-TR", { maximumFractionDigits: 0 }) + " ₺";

export const ClientGroupsGrid = ({
  groups,
  search,
  onSearch,
  sort,
  onSort,
  onOpen,
  isDemo,
}: Props) => {
  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Müvekkil adı, e-posta veya dava aşaması ara…"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={sort} onValueChange={(v) => onSort(v as any)}>
          <SelectTrigger className="md:w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="recent">Son Güncelleme</SelectItem>
            <SelectItem value="urgency">Aciliyet</SelectItem>
            <SelectItem value="value">Toplam Tutar</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {groups.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">
              {search ? "Aramanıza uygun müvekkil bulunamadı" : "Henüz müvekkiliniz yok"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {groups.map((g) => {
            const ws = g.primary?.workflow_status || "";
            const stageLabel = STATUS_LABEL[ws] || ws || "—";
            const consult = g.primary?.consultation_type;
            const isOnly = g.items.length === 1 && (consult === "online" || consult === "video");
            const allPaid = g.paidCount === g.items.length;
            return (
              <Card
                key={g.client.id}
                onClick={() => onOpen(g.client.id)}
                className="cursor-pointer bg-card/60 backdrop-blur-sm border-border/60 hover:border-primary/40 transition-all group"
              >
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar className="h-11 w-11 ring-2 ring-primary/15">
                        <AvatarImage
                          src={`https://api.dicebear.com/7.x/initials/svg?seed=${g.client.name}`}
                        />
                        <AvatarFallback>
                          {g.client.name
                            ?.split(" ")
                            .map((n: string) => n[0])
                            .join("")
                            .toUpperCase()
                            .slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="font-semibold truncate flex items-center gap-1.5">
                          {g.client.name}
                          {isDemo && (
                            <span className="text-[10px] text-amber-500 font-medium">(Demo)</span>
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {g.client.email}
                        </p>
                      </div>
                    </div>
                    {g.urgentCount > 0 && (
                      <Badge
                        variant="outline"
                        className="bg-destructive/15 text-destructive border-destructive/30 shrink-0"
                      >
                        <AlertTriangle className="w-3 h-3 mr-1" />
                        {g.urgentCount} acil
                      </Badge>
                    )}
                  </div>

                  {/* Active case info */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="secondary" className="text-[11px]">
                      <Briefcase className="w-3 h-3 mr-1" />
                      {isOnly ? "Hukuki Danışmanlık" : `${g.items.length} dava`}
                    </Badge>
                    <Badge variant="outline" className="text-[11px]">
                      {stageLabel}
                    </Badge>
                    {allPaid ? (
                      <Badge
                        variant="outline"
                        className="bg-emerald-500/15 text-emerald-500 border-emerald-500/30 text-[11px]"
                      >
                        <CreditCard className="w-3 h-3 mr-1" />
                        Tam Ödendi
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="bg-amber-500/15 text-amber-500 border-amber-500/30 text-[11px]"
                      >
                        <CreditCard className="w-3 h-3 mr-1" />
                        {g.paidCount}/{g.items.length} ödendi
                      </Badge>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-2 border-t border-border/50 text-xs">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {g.lastUpdate
                        ? format(new Date(g.lastUpdate), "d MMM yyyy", { locale: tr })
                        : "—"}
                    </span>
                    <span className="font-semibold text-primary">{formatTRY(g.totalValue)}</span>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-between mt-1 group-hover:bg-primary/10"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpen(g.client.id);
                    }}
                  >
                    Detaylı Görüntüle
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ClientGroupsGrid;
