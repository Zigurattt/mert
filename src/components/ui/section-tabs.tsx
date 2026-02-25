import * as Tabs from "@radix-ui/react-tabs";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface SectionTabItem {
  value: string;
  label: string;
  icon?: React.ReactNode;
}

interface SectionTabsProps {
  items: SectionTabItem[];
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
  title?: string;
  description?: string;
}

export function SectionTabs({ items, defaultValue, value, onValueChange, children, title, description }: SectionTabsProps) {
  const [internalValue, setInternalValue] = useState(defaultValue || items[0]?.value || "");
  const currentValue = value ?? internalValue;
  const handleChange = onValueChange ?? setInternalValue;

  return (
    <Tabs.Root value={currentValue} onValueChange={handleChange}>
      {(title || description) && (
        <div className="mb-4">
          {title && <h2 className="text-xl sm:text-2xl font-bold text-foreground">{title}</h2>}
          {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
        </div>
      )}

      {/* Desktop tabs */}
      <div className="hidden sm:block">
        <Tabs.List className="flex items-center gap-x-3 overflow-x-auto border-b border-border">
          {items.map((item) => (
            <Tabs.Trigger
              key={item.value}
              value={item.value}
              className={cn(
                "group outline-none flex items-center gap-x-2 border-b-2 py-2.5 px-1 text-sm font-medium whitespace-nowrap transition-colors",
                "border-transparent text-muted-foreground hover:text-foreground hover:border-border",
                "data-[state=active]:border-primary data-[state=active]:text-primary"
              )}
            >
              {item.icon && <span className="size-4 shrink-0">{item.icon}</span>}
              {item.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </div>

      {/* Mobile select */}
      <div className="block sm:hidden mb-3">
        <label htmlFor="section-tab-select" className="sr-only">Sekme Seçin</label>
        <select
          id="section-tab-select"
          value={currentValue}
          onChange={(e) => handleChange(e.target.value)}
          className="w-full rounded-lg border border-border bg-card py-2.5 px-3 text-sm text-foreground shadow-sm focus:border-primary focus:ring-1 focus:ring-primary"
        >
          {items.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      {children}
    </Tabs.Root>
  );
}

export { Tabs as SectionTabsContent };

export function SectionTabPanel({ value, children, className }: { value: string; children: React.ReactNode; className?: string }) {
  return (
    <Tabs.Content value={value} className={cn("mt-4 outline-none", className)}>
      {children}
    </Tabs.Content>
  );
}
