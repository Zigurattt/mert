import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Plus } from "lucide-react";
import { motion } from "framer-motion";

export interface PickerItem {
  id: string;
  title: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
}

interface WidgetPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: PickerItem[];
  onAdd: (id: string) => void;
}

export function WidgetPicker({ open, onOpenChange, items, onAdd }: WidgetPickerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-2xl max-h-[80vh]">
        <SheetHeader className="text-left">
          <SheetTitle>Widget Ekle</SheetTitle>
          <p className="text-xs text-muted-foreground">
            Gizlediğiniz widget'ları panonuza geri ekleyin.
          </p>
        </SheetHeader>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 overflow-y-auto pb-6">
          {items.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8 col-span-full">
              Tüm widget'lar zaten panonuzda.
            </p>
          )}
          {items.map((it, i) => {
            const Icon = it.icon ?? Plus;
            return (
              <motion.button
                key={it.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => {
                  onAdd(it.id);
                  if (items.length === 1) onOpenChange(false);
                }}
                className="flex items-start gap-3 p-3 rounded-xl border border-border hover:border-primary/40 hover:bg-muted/50 text-left transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{it.title}</p>
                  {it.description && (
                    <p className="text-[11px] text-muted-foreground line-clamp-2">{it.description}</p>
                  )}
                </div>
                <Plus className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />
              </motion.button>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
