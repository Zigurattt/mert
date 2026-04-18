import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  Mail,
  Phone,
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

const STATUS_COLOR: Record<string, string> = {
  deposit_pending: "bg-amber-500/15 text-amber-500 border-amber-500/30",
  awaiting_lawyer_response: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  awaiting_payment_plan: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
  awaiting_payment_plan_acceptance: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  awaiting_payment_plan_revision: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  awaiting_remaining_payment: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  awaiting_documents: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  awaiting_admin_approval: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
  awaiting_document_correction: "bg-destructive/15 text-destructive border-destructive/30",
  completed: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
  cancelled: "bg-muted text-muted-foreground border-border",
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
      <div className="flex flex-col md:flex-row gap-2 items-start md:items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Müvekkil adı, e-posta veya dava aşaması ara…"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={sort} onValueChange={(v) => onSort(v as any)}>
          <SelectTrigger className="md:w-56 w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="recent">Son Güncelleme</SelectItem>
            <SelectItem value="urgency">Aciliyet</SelectItem>
            <SelectItem value="value">Toplam Tutar</SelectItem>
          </SelectContent>
        </Select>
        <Badge variant="outline" className="shrink-0">
          {groups.length} müvekkil
        </Badge>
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
        <div className="space-y-2.5">
          {groups.map((g) => {
            const ws = g.primary?.workflow_status || "";
            const stageLabel = STATUS_LABEL[ws] || ws || "—";
            const stageColor = STATUS_COLOR[ws] || "bg-muted text-muted-foreground border-border";
            const consult = g.primary?.consultation_type;
            const isOnly =
              g.items.length === 1 && (consult === "online" || consult === "video");
            const allPaid = g.paidCount === g.items.length;

            return (
              <Card
                key={g.client.id}
                onClick={() => onOpen(g.client.id)}
                className="cursor-pointer bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/40 hover:bg-card/80 transition-all group"
              >
                <CardContent className="p-3 md:p-4">
                  <div className="flex items-center gap-3 md:gap-4">
                    {/* SOL — Avatar + identity */}
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <Avatar className="h-12 w-12 ring-2 ring-primary/15 shrink-0">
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
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="font-semibold truncate text-sm md:text-base">
                            {g.client.name}
                          </p>
                          {isDemo && (
                            <span className="text-[10px] text-amber-500 font-medium">
                              (Demo)
                            </span>
                          )}
                          {g.urgentCount > 0 && (
                            <Badge
                              variant="outline"
                              className="bg-destructive/15 text-destructive border-destructive/30 h-5 text-[10px] px-1.5"
                            >
                              <AlertTriangle className="w-2.5 h-2.5 mr-0.5" />
                              {g.urgentCount} acil
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-0.5">
                          <span className="flex items-center gap-1 truncate max-w-[180px]">
                            <Mail className="w-3 h-3 shrink-0" />
                            <span className="truncate">{g.client.email}</span>
                          </span>
                          {g.client.phone && (
                            <span className="hidden sm:flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {g.client.phone}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* ORTA — Aşama / dava türü chips */}
                    <div className="hidden md:flex items-center gap-1.5 shrink-0">
                      <Badge variant="secondary" className="text-[11px] gap-1">
                        <Briefcase className="w-3 h-3" />
                        {isOnly ? "Danışmanlık" : `${g.items.length} dava`}
                      </Badge>
                      <Badge variant="outline" className={`text-[11px] ${stageColor}`}>
                        {stageLabel}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={`text-[11px] gap-1 ${
                          allPaid
                            ? "bg-emerald-500/15 text-emerald-500 border-emerald-500/30"
                            : "bg-amber-500/15 text-amber-500 border-amber-500/30"
                        }`}
                      >
                        <CreditCard className="w-3 h-3" />
                        {allPaid ? "Tam Ödendi" : `${g.paidCount}/${g.items.length}`}
                      </Badge>
                    </div>

                    {/* SAĞ — Tutar + tarih + chevron */}
                    <div className="flex items-center gap-2 md:gap-4 shrink-0">
                      <div className="text-right">
                        <p className="text-sm md:text-base font-bold text-primary leading-tight">
                          {formatTRY(g.totalValue)}
                        </p>
                        <p className="text-[10px] text-muted-foreground flex items-center gap-1 justify-end mt-0.5">
                          <Calendar className="w-2.5 h-2.5" />
                          {g.lastUpdate
                            ? format(new Date(g.lastUpdate), "d MMM", { locale: tr })
                            : "—"}
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>

                  {/* Mobile chips (alt satır) */}
                  <div className="md:hidden flex items-center gap-1.5 mt-2.5 pt-2.5 border-t border-border/40 flex-wrap">
                    <Badge variant="secondary" className="text-[10px] gap-1 h-5">
                      <Briefcase className="w-2.5 h-2.5" />
                      {isOnly ? "Danışmanlık" : `${g.items.length} dava`}
                    </Badge>
                    <Badge variant="outline" className={`text-[10px] h-5 ${stageColor}`}>
                      {stageLabel}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={`text-[10px] h-5 gap-1 ${
                        allPaid
                          ? "bg-emerald-500/15 text-emerald-500 border-emerald-500/30"
                          : "bg-amber-500/15 text-amber-500 border-amber-500/30"
                      }`}
                    >
                      <CreditCard className="w-2.5 h-2.5" />
                      {allPaid ? "Ödendi" : `${g.paidCount}/${g.items.length}`}
                    </Badge>
                  </div>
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
