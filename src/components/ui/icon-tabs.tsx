import * as TabsPrimitive from "@radix-ui/react-tabs";
import * as React from "react";
import { useState, useEffect, useRef, useCallback } from "react";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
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
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredValue, setHoveredValue] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedValue) setCurrent(selectedValue);
  }, [selectedValue]);

  // Click outside to close
  useEffect(() => {
    const handler = (e: MouseEvent | TouchEvent) => {
      if (!dropdownRef.current || dropdownRef.current.contains(e.target as Node)) return;
      setIsOpen(false);
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, []);

  const handleSelect = useCallback((value: string) => {
    setCurrent(value);
    onValueChange?.(value);
    setIsOpen(false);
  }, [onValueChange]);

  const selectedItem = items.find((i) => i.value === current) || items[0];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { when: "beforeChildren" as const, staggerChildren: 0.06 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: -8 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] } },
  };

  return (
    <div className="mb-4">
      {/* Desktop: underline tabs with icons */}
      <TabsPrimitive.List
        ref={ref}
        className={cn(
          "hidden sm:flex w-full border-b border-border items-center gap-x-3 overflow-x-auto text-sm",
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

      {/* Mobile: fluid animated dropdown */}
      <MotionConfig reducedMotion="user">
        <div className="relative flex sm:hidden" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className={cn(
              "w-full flex items-center justify-between rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium shadow-sm transition-colors duration-200",
              "focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring",
              isOpen ? "bg-muted text-foreground" : "text-foreground hover:bg-muted/50"
            )}
            aria-expanded={isOpen}
            aria-haspopup="true"
          >
            <span className="flex items-center gap-2">
              {selectedItem?.icon && (
                <span className="shrink-0 [&>svg]:h-4 [&>svg]:w-4">{selectedItem.icon}</span>
              )}
              {selectedItem?.label}
            </span>
            <motion.div
              animate={{ rotate: isOpen ? 180 : 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center justify-center"
            >
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </motion.div>
          </button>

          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 1, height: 0 }}
                animate={{
                  opacity: 1,
                  height: "auto",
                  transition: { type: "spring", stiffness: 500, damping: 30, mass: 1 },
                }}
                exit={{
                  opacity: 0,
                  height: 0,
                  transition: { type: "spring", stiffness: 500, damping: 30, mass: 1 },
                }}
                className="absolute left-0 right-0 top-full mt-1.5 z-50 overflow-hidden"
                onKeyDown={(e) => e.key === "Escape" && setIsOpen(false)}
              >
                <motion.div
                  className="w-full rounded-xl border border-border bg-card p-1 shadow-lg"
                  initial={{ borderRadius: 8 }}
                  animate={{ borderRadius: 12, transition: { duration: 0.2 } }}
                  style={{ transformOrigin: "top" }}
                >
                  <motion.div
                    className="py-1 relative"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                  >
                    {items.map((item, index) => {
                      const isActive = current === item.value;
                      const isHovered = hoveredValue === item.value;

                      return (
                        <motion.button
                          key={item.value}
                          type="button"
                          onClick={() => handleSelect(item.value)}
                          onHoverStart={() => setHoveredValue(item.value)}
                          onHoverEnd={() => setHoveredValue(null)}
                          className={cn(
                            "relative flex w-full items-center gap-2 px-3 py-2.5 text-sm rounded-lg",
                            "transition-colors duration-150 focus:outline-none",
                            isActive || isHovered
                              ? "text-foreground bg-muted/60"
                              : "text-muted-foreground"
                          )}
                          whileTap={{ scale: 0.98 }}
                          variants={itemVariants}
                        >
                          {item.icon && (
                            <motion.span
                              className="shrink-0 [&>svg]:h-4 [&>svg]:w-4"
                              initial={false}
                              animate={isHovered ? { scale: 1.15 } : { scale: 1 }}
                            >
                              {item.icon}
                            </motion.span>
                          )}
                          <span className="font-medium">{item.label}</span>
                          {isActive && (
                            <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
                          )}
                        </motion.button>
                      );
                    })}
                  </motion.div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </MotionConfig>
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
