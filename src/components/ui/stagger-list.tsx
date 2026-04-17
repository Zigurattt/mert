import { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StaggerListProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  stagger?: number;
}

/**
 * Wrap a list to fade-in items with a small stagger.
 * Each direct child is wrapped in a motion.div.
 */
export const StaggerList = ({
  children,
  className,
  delay = 0,
  stagger = 0.05,
}: StaggerListProps) => {
  const items = Array.isArray(children) ? children : [children];

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: stagger, delayChildren: delay },
        },
      }}
      className={cn(className)}
    >
      {items.map((child, i) => (
        <motion.div
          key={i}
          variants={{
            hidden: { opacity: 0, y: 8 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { duration: 0.25, ease: "easeOut" },
            },
          }}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
};

export default StaggerList;
