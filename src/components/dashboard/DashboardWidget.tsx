import { ReactNode } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { motion, AnimatePresence } from "framer-motion";
import { Minus, Square, Maximize2, Rows } from "lucide-react";
import { cn } from "@/lib/utils";
import type { WidgetSize } from "@/hooks/useDashboardLayout";

interface DashboardWidgetProps {
  id: string;
  size: WidgetSize;
  editMode: boolean;
  children: ReactNode;
  onRemove: (id: string) => void;
  onResize: (id: string, size: WidgetSize) => void;
}

const sizeColSpan: Record<WidgetSize, string> = {
  s: "md:col-span-1",
  m: "md:col-span-2",
  l: "md:col-span-2 lg:col-span-3",
};

export function DashboardWidget({
  id,
  size,
  editMode,
  children,
  onRemove,
  onResize,
}: DashboardWidgetProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled: !editMode });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  };

  const sizes: { v: WidgetSize; icon: typeof Square; label: string }[] = [
    { v: "s", icon: Square, label: "Küçük" },
    { v: "m", icon: Rows, label: "Orta" },
    { v: "l", icon: Maximize2, label: "Geniş" },
  ];

  return (
    <motion.div
      layout
      ref={setNodeRef}
      style={style}
      className={cn(
        "relative col-span-1 sm:col-span-1",
        sizeColSpan[size],
        isDragging && "opacity-80",
      )}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      {...(editMode ? attributes : {})}
      {...(editMode ? listeners : {})}
      animate={
        editMode && !isDragging
          ? { rotate: [-0.25, 0.25, -0.25], transition: { repeat: Infinity, duration: 1.6, ease: "easeInOut" } }
          : { rotate: 0 }
      }
    >
      <div
        className={cn(
          "relative h-full transition-shadow",
          editMode && "ring-2 ring-primary/40 ring-offset-2 ring-offset-background rounded-2xl",
        )}
      >
        {/* Disable inner clicks while editing */}
        {editMode && (
          <div className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing rounded-2xl" aria-hidden />
        )}

        <AnimatePresence>
          {editMode && (
            <>
              <motion.button
                key="remove"
                type="button"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(id);
                }}
                className="absolute -top-2 -left-2 z-20 w-7 h-7 rounded-full bg-destructive text-destructive-foreground shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
                aria-label="Widget'ı kaldır"
              >
                <Minus className="w-4 h-4" />
              </motion.button>

              <motion.div
                key="resize"
                initial={{ y: 8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 8, opacity: 0 }}
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute -bottom-2 right-2 z-20 flex items-center gap-1 bg-card border border-border rounded-full shadow-lg px-1 py-1"
              >
                {sizes.map((s) => {
                  const Icon = s.icon;
                  const active = size === s.v;
                  return (
                    <button
                      key={s.v}
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        onResize(id, s.v);
                      }}
                      aria-label={`Boyut: ${s.label}`}
                      className={cn(
                        "w-7 h-7 rounded-full flex items-center justify-center transition-colors",
                        active
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-muted",
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {children}
      </div>
    </motion.div>
  );
}
