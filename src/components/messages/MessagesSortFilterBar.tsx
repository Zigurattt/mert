import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { ArrowDownAZ, ArrowUpAZ, Calendar, Bell, ArrowUpDown, Filter, X } from "lucide-react";

export type SortKey =
  | "date_desc"
  | "date_asc"
  | "unread_desc"
  | "name_asc"
  | "name_desc";

export type FilterChip = "unread" | "with_files" | "active";

const SORT_OPTIONS: { key: SortKey; label: string; icon: any }[] = [
  { key: "date_desc", label: "Tarih: Yeni → Eski", icon: Calendar },
  { key: "date_asc", label: "Tarih: Eski → Yeni", icon: Calendar },
  { key: "unread_desc", label: "Okunmamış sayısı", icon: Bell },
  { key: "name_asc", label: "İsim: A → Z", icon: ArrowDownAZ },
  { key: "name_desc", label: "İsim: Z → A", icon: ArrowUpAZ },
];

const CHIP_LABELS: Record<FilterChip, string> = {
  unread: "Okunmamış",
  with_files: "Dosyalı",
  active: "Aktif",
};

interface MessagesSortFilterBarProps {
  sort: SortKey;
  onSortChange: (s: SortKey) => void;
  filters: Set<FilterChip>;
  onToggleFilter: (chip: FilterChip) => void;
  onClearFilters: () => void;
  totalCount: number;
  visibleCount: number;
}

export const MessagesSortFilterBar = ({
  sort,
  onSortChange,
  filters,
  onToggleFilter,
  onClearFilters,
  totalCount,
  visibleCount,
}: MessagesSortFilterBarProps) => {
  const currentSort = SORT_OPTIONS.find((o) => o.key === sort) || SORT_OPTIONS[0];
  const SortIcon = currentSort.icon;

  return (
    <div className="flex items-center justify-between gap-3 flex-wrap pb-1">
      <div className="flex items-center gap-2 flex-wrap">
        {(["unread", "with_files", "active"] as FilterChip[]).map((chip) => {
          const active = filters.has(chip);
          return (
            <Button
              key={chip}
              variant={active ? "default" : "outline"}
              size="sm"
              onClick={() => onToggleFilter(chip)}
              className="h-7 px-2.5 text-xs gap-1"
            >
              <Filter className="h-3 w-3" />
              {CHIP_LABELS[chip]}
            </Button>
          );
        })}
        {filters.size > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="h-7 px-2 text-xs text-muted-foreground gap-1"
          >
            <X className="h-3 w-3" />
            Temizle
          </Button>
        )}
        <Badge variant="outline" className="text-[10px] h-5 border-border/60 text-muted-foreground">
          {visibleCount}/{totalCount}
        </Badge>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-7 px-2.5 text-xs gap-1.5">
            <ArrowUpDown className="h-3 w-3" />
            <SortIcon className="h-3 w-3" />
            <span className="hidden sm:inline">{currentSort.label}</span>
            <span className="sm:hidden">Sırala</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 bg-popover">
          <DropdownMenuLabel className="text-xs">Sıralama</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {SORT_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            return (
              <DropdownMenuItem
                key={opt.key}
                onClick={() => onSortChange(opt.key)}
                className={`text-xs gap-2 ${sort === opt.key ? "bg-accent" : ""}`}
              >
                <Icon className="h-3.5 w-3.5" />
                {opt.label}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

// Sorting / filtering helper
export interface SortableConversation {
  id: string;
  appointment_date: string;
  start_time?: string;
  status: string;
  payment_status?: string;
  _name: string;
  _unread: number;
  _hasFiles: boolean;
  _isActive: boolean;
}

export const applyMessageSortAndFilter = <T extends SortableConversation>(
  list: T[],
  sort: SortKey,
  filters: Set<FilterChip>,
): T[] => {
  let out = [...list];
  if (filters.has("unread")) out = out.filter((c) => c._unread > 0);
  if (filters.has("with_files")) out = out.filter((c) => c._hasFiles);
  if (filters.has("active")) out = out.filter((c) => c._isActive);

  const dateValue = (c: SortableConversation) => {
    const d = c.appointment_date ? new Date(c.appointment_date).getTime() : 0;
    return d;
  };

  switch (sort) {
    case "date_asc":
      out.sort((a, b) => dateValue(a) - dateValue(b));
      break;
    case "unread_desc":
      out.sort((a, b) => b._unread - a._unread || dateValue(b) - dateValue(a));
      break;
    case "name_asc":
      out.sort((a, b) => a._name.localeCompare(b._name, "tr"));
      break;
    case "name_desc":
      out.sort((a, b) => b._name.localeCompare(a._name, "tr"));
      break;
    case "date_desc":
    default:
      out.sort((a, b) => dateValue(b) - dateValue(a));
  }
  return out;
};
