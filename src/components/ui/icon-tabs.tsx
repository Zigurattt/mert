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
      {/* Desktop: underline tabs with icons */}
      <TabsPrimitive.List
        ref={ref}
        className={cn(
          "hidden sm:flex w-full border-b border-border items-center justify-center gap-x-3 overflow-x-auto text-sm",
          className
        )}
        {...props}
      >
        {items.map((item) => (
          <TabsPrimitive.Trigger
            key={item.value}
            value={item.value}
            className={cn(
              "group outline-none py-1.5 border-b-2 border-transparent",
              "text-muted-foreground",
              "data-[state=active]:border-primary data-[state=active]:text-primary"
            )}
          >
            <div className="flex items-center gap-x-2 py-1.5 px-3 rounded-lg duration-150 group-hover:text-primary group-hover:bg-muted/50 group-active:bg-muted font-medium">
              {item.icon && (
                <span className="shrink-0 [&>svg]:h-5 [&>svg]:w-5">{item.icon}</span>
              )}
              {item.label}
            </div>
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
