import * as TabsPrimitive from "@radix-ui/react-tabs";
import * as React from "react";
import { cn } from "@/lib/utils";

const IconTabs = TabsPrimitive.Root;

const IconTabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      "flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide",
      className
    )}
    {...props}
  />
));
IconTabsList.displayName = "IconTabsList";

interface IconTabsTriggerProps
  extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> {
  icon?: React.ReactNode;
}

const IconTabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  IconTabsTriggerProps
>(({ className, icon, children, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      "group flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap transition-all duration-200 outline-none",
      "border-border bg-card/60 text-muted-foreground hover:bg-accent hover:text-accent-foreground",
      "data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md",
      "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
      className
    )}
    {...props}
  >
    {icon && (
      <span className="shrink-0 [&>svg]:h-4 [&>svg]:w-4">{icon}</span>
    )}
    <span>{children}</span>
  </TabsPrimitive.Trigger>
));
IconTabsTrigger.displayName = "IconTabsTrigger";

const IconTabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      "mt-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
      className
    )}
    {...props}
  />
));
IconTabsContent.displayName = "IconTabsContent";

export { IconTabs, IconTabsList, IconTabsTrigger, IconTabsContent };
