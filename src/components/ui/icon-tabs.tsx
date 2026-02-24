import * as TabsPrimitive from "@radix-ui/react-tabs";
import * as React from "react";
import { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const IconTabs = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Root
    ref={ref}
    className={cn("w-full", className)}
    {...props}
  />
));
IconTabs.displayName = "IconTabs";

interface TabItem {
  value: string;
  label: string;
  icon?: React.ReactNode;
}

interface IconTabsListProps
  extends Omit<React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>, "children"> {
  items: TabItem[];
  selectedValue?: string;
  onValueChange?: (value: string) => void;
}

const IconTabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  IconTabsListProps
>(({ className, items, selectedValue, onValueChange, ...props }, ref) => {
  const [current, setCurrent] = useState(selectedValue || items[0]?.value || "");

  useEffect(() => {
    if (selectedValue) setCurrent(selectedValue);
  }, [selectedValue]);

  return (
    <div className="mb-4">
      {/* Desktop: pill tabs */}
      <TabsPrimitive.List
        ref={ref}
        className={cn(
          "hidden sm:flex items-center gap-x-3 overflow-x-auto pb-1",
          className
        )}
        {...props}
      >
        {items.map((item) => (
          <TabsPrimitive.Trigger
            key={item.value}
            value={item.value}
            className={cn(
              "group flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap transition-all duration-200 outline-none",
              "border-border bg-card/80 text-muted-foreground hover:text-foreground",
              "data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg",
              "focus-visible:ring-2 focus-visible:ring-ring"
            )}
          >
            {item.icon && (
              <span className="shrink-0 [&>svg]:h-4 [&>svg]:w-4">{item.icon}</span>
            )}
            {item.label}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>

      {/* Mobile: select dropdown */}
      <div className="relative flex sm:hidden">
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <select
          value={current}
          onChange={(e) => {
            setCurrent(e.target.value);
            onValueChange?.(e.target.value);
          }}
          className="w-full cursor-pointer appearance-none truncate rounded-lg border border-border bg-card py-2.5 pl-4 pr-10 text-sm font-medium text-foreground shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring"
        >
          {items.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
});
IconTabsList.displayName = "IconTabsList";

const IconTabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      "mt-2 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
      className
    )}
    {...props}
  />
));
IconTabsContent.displayName = "IconTabsContent";

export { IconTabs, IconTabsList, IconTabsContent };
export type { TabItem };
