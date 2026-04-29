import { useState } from "react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { CalendarIcon, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface AppointmentsToolbarProps {
  search: string;
  onSearchChange: (v: string) => void;
  date: Date | undefined;
  onDateChange: (d: Date | undefined) => void;
  status: string;
  onStatusChange: (s: string) => void;
  /** Visible counts displayed as quick-filter chips */
  counts?: {
    all: number;
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
  };
  /** Override search placeholder (e.g. "Müvekkil ara" vs "Avukat ara") */
  searchPlaceholder?: string;
}

const STATUS_OPTIONS = [
  { value: "all", label: "Tüm Durumlar" },
  { value: "pending", label: "Bekleyen" },
  { value: "confirmed", label: "Onaylanan" },
  { value: "completed", label: "Tamamlanan" },
  { value: "cancelled", label: "İptal Edilen" },
] as const;

const CHIP_DEFS = [
  { key: "all", label: "Tümü" },
  { key: "pending", label: "Bekleyen" },
  { key: "confirmed", label: "Onaylı" },
  { key: "completed", label: "Tamamlanan" },
  { key: "cancelled", label: "İptal" },
] as const;

const AppointmentsToolbar = ({
  search,
  onSearchChange,
  date,
  onDateChange,
  status,
  onStatusChange,
  counts,
  searchPlaceholder = "Ara...",
}: AppointmentsToolbarProps) => {
  const [open, setOpen] = useState(false);
  const hasActiveFilter = !!date || status !== "all" || !!search;

  const clearAll = () => {
    onSearchChange("");
    onStatusChange("all");
    onDateChange(undefined);
  };

  return (
    <div className="space-y-3 mb-4">
      <div className="flex flex-col sm:flex-row gap-2">
        {/* Search */}
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="pl-9 h-10"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1"
              aria-label="Aramayı temizle"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Date filter */}
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "h-10 justify-start text-left font-normal min-w-[180px]",
                !date && "text-muted-foreground",
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date ? format(date, "d MMMM yyyy", { locale: tr }) : "Tarih seç"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={date}
              onSelect={(d) => {
                onDateChange(d);
                setOpen(false);
              }}
              locale={tr}
              initialFocus
              className={cn("p-3 pointer-events-auto")}
            />
            {date && (
              <div className="p-2 border-t">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    onDateChange(undefined);
                    setOpen(false);
                  }}
                >
                  Tarihi Temizle
                </Button>
              </div>
            )}
          </PopoverContent>
        </Popover>

        {/* Status filter */}
        <Select value={status} onValueChange={onStatusChange}>
          <SelectTrigger className="h-10 min-w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasActiveFilter && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAll}
            className="h-10 text-muted-foreground hover:text-[hsl(var(--bordo))]"
          >
            <X className="h-4 w-4 mr-1" />
            Temizle
          </Button>
        )}
      </div>

      {/* Quick chips */}
      {counts && (
        <div className="flex flex-wrap gap-2">
          {CHIP_DEFS.map((c) => {
            const value = counts[c.key as keyof typeof counts] ?? 0;
            const active = status === c.key;
            return (
              <button
                key={c.key}
                type="button"
                onClick={() => onStatusChange(c.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-colors",
                  active
                    ? "bg-[hsl(var(--bordo))] text-[hsl(var(--bordo-foreground))] border-[hsl(var(--bordo))]"
                    : "bg-background text-muted-foreground border-border hover:border-[hsl(var(--bordo))] hover:text-[hsl(var(--bordo))]",
                )}
              >
                {c.label}
                <Badge
                  variant="outline"
                  className={cn(
                    "h-4 min-w-4 px-1 text-[10px] leading-none border-0",
                    active
                      ? "bg-white/20 text-[hsl(var(--bordo-foreground))]"
                      : "bg-muted text-foreground",
                  )}
                >
                  {value}
                </Badge>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AppointmentsToolbar;
