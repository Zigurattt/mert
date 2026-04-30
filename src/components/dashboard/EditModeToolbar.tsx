import { motion, AnimatePresence } from "framer-motion";
import { Pencil, Check, RotateCcw, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EditModeToolbarProps {
  editMode: boolean;
  hiddenCount: number;
  onToggleEdit: () => void;
  onReset: () => void;
  onOpenPicker: () => void;
}

export function EditModeToolbar({
  editMode,
  hiddenCount,
  onToggleEdit,
  onReset,
  onOpenPicker,
}: EditModeToolbarProps) {
  return (
    <div className="flex items-center justify-end gap-2 mb-3">
      <AnimatePresence>
        {editMode && (
          <>
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ type: "spring", stiffness: 280, damping: 24 }}
            >
              <Button
                variant="outline"
                size="sm"
                onClick={onOpenPicker}
                className="h-8 text-xs gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Widget Ekle{hiddenCount > 0 && ` (${hiddenCount})`}
              </Button>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ delay: 0.04, type: "spring", stiffness: 280, damping: 24 }}
            >
              <Button
                variant="outline"
                size="sm"
                onClick={onReset}
                className="h-8 text-xs gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Sıfırla
              </Button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      <Button
        variant={editMode ? "default" : "outline"}
        size="sm"
        onClick={onToggleEdit}
        className="h-8 text-xs gap-1.5"
      >
        {editMode ? (
          <>
            <Check className="w-3.5 h-3.5" />
            Bitti
          </>
        ) : (
          <>
            <Pencil className="w-3.5 h-3.5" />
            Düzenle
          </>
        )}
      </Button>
    </div>
  );
}
