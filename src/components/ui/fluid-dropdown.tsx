"use client"

import * as React from "react"
import { motion, AnimatePresence, MotionConfig } from "framer-motion"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

function useClickAway(ref: React.RefObject<HTMLElement>, handler: (event: MouseEvent | TouchEvent) => void) {
  React.useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(event.target as Node)) return
      handler(event)
    }
    document.addEventListener("mousedown", listener)
    document.addEventListener("touchstart", listener)
    return () => {
      document.removeEventListener("mousedown", listener)
      document.removeEventListener("touchstart", listener)
    }
  }, [ref, handler])
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { when: "beforeChildren", staggerChildren: 0.06 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: -6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.2, ease: "easeOut" as const },
  },
}

export interface FluidDropdownItem {
  label: string
  icon: React.ReactNode
  action: () => void
  active?: boolean
}

interface FluidDropdownProps {
  label: string
  icon: React.ReactNode
  items: FluidDropdownItem[]
  className?: string
}

export function FluidDropdown({ label, icon, items, className }: FluidDropdownProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null)
  const dropdownRef = React.useRef<HTMLDivElement>(null)

  useClickAway(dropdownRef as React.RefObject<HTMLElement>, () => setIsOpen(false))

  return (
    <MotionConfig reducedMotion="user">
      <div ref={dropdownRef} className={cn("relative w-full", className)}>
        {/* Trigger */}
        <button
          onClick={() => setIsOpen((v) => !v)}
          className={cn(
            "flex items-center gap-3 w-full p-3 rounded-lg text-left transition-colors group",
            isOpen ? "bg-secondary" : "hover:bg-secondary"
          )}
          aria-expanded={isOpen}
        >
          <div className="text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0">
            {icon}
          </div>
          <span className="flex-1 text-sm font-medium text-foreground">{label}</span>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="text-muted-foreground"
          >
            <ChevronDown className="h-4 w-4" />
          </motion.div>
        </button>

        {/* Dropdown panel */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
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
              className="overflow-hidden"
            >
              <motion.div
                className="ml-4 pl-3 border-l border-border mt-1 mb-1 relative"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
              >
                {/* Hover highlight */}
                {hoveredIdx !== null && (
                  <motion.div
                    layoutId={`highlight-${label}`}
                    className="absolute inset-x-0 bg-secondary rounded-md pointer-events-none"
                    style={{ top: hoveredIdx * 44, height: 40 }}
                    transition={{ type: "spring", bounce: 0.15, duration: 0.35 }}
                  />
                )}

                {items.map((item, idx) => (
                  <motion.button
                    key={idx}
                    variants={itemVariants}
                    onClick={() => {
                      item.action()
                      setIsOpen(false)
                    }}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="relative flex items-center gap-2.5 w-full px-3 py-2.5 rounded-md text-left transition-colors"
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="text-muted-foreground flex-shrink-0">{item.icon}</div>
                    <span className="text-sm text-foreground">{item.label}</span>
                  </motion.button>
                ))}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  )
}
