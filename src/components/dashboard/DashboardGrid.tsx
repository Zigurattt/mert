import { ReactNode, useMemo, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { restrictToParentElement } from "@dnd-kit/modifiers";
import { SortableContext, rectSortingStrategy, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useDashboardLayout, WidgetLayout } from "@/hooks/useDashboardLayout";
import { DashboardWidget } from "./DashboardWidget";
import { EditModeToolbar } from "./EditModeToolbar";
import { WidgetPicker, PickerItem } from "./WidgetPicker";

export interface WidgetDefinition {
  id: string;
  title: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  defaultSize: WidgetLayout["size"];
  visibleByDefault?: boolean;
  render: () => ReactNode;
}

interface DashboardGridProps {
  role: "lawyer" | "client";
  userId: string | null | undefined;
  widgets: WidgetDefinition[];
}

export function DashboardGrid({ role, userId, widgets }: DashboardGridProps) {
  const defaults: WidgetLayout[] = useMemo(
    () =>
      widgets.map((w) => ({
        id: w.id,
        size: w.defaultSize,
        visible: w.visibleByDefault !== false,
      })),
    [widgets],
  );

  const widgetMap = useMemo(() => new Map(widgets.map((w) => [w.id, w])), [widgets]);

  const {
    visible,
    hidden,
    editMode,
    setEditMode,
    reorder,
    setSize,
    remove,
    add,
    reset,
  } = useDashboardLayout(role, userId, defaults);

  const [pickerOpen, setPickerOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over) return;
    if (e.active.id === e.over.id) return;
    reorder(String(e.active.id), String(e.over.id));
  };

  const pickerItems: PickerItem[] = hidden
    .map((h) => widgetMap.get(h.id))
    .filter(Boolean)
    .map((w) => ({
      id: w!.id,
      title: w!.title,
      description: w!.description,
      icon: w!.icon,
    }));

  return (
    <div>
      <EditModeToolbar
        editMode={editMode}
        hiddenCount={hidden.length}
        onToggleEdit={() => setEditMode(!editMode)}
        onReset={() => {
          if (window.confirm("Pano düzenini varsayılan haline döndürmek istiyor musunuz?")) {
            reset();
          }
        }}
        onOpenPicker={() => setPickerOpen(true)}
      />

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
        modifiers={[restrictToParentElement]}
      >
        <SortableContext items={visible.map((v) => v.id)} strategy={rectSortingStrategy}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 auto-rows-min">
            {visible.map((w) => {
              const def = widgetMap.get(w.id);
              if (!def) return null;
              return (
                <DashboardWidget
                  key={w.id}
                  id={w.id}
                  size={w.size}
                  editMode={editMode}
                  onRemove={remove}
                  onResize={setSize}
                >
                  {def.render()}
                </DashboardWidget>
              );
            })}
          </div>
        </SortableContext>
      </DndContext>

      <WidgetPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        items={pickerItems}
        onAdd={add}
      />
    </div>
  );
}
