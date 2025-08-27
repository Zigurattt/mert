import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const legalBadgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground",
        legal:
          "border-transparent bg-legal-gold text-legal-dark hover:bg-legal-gold/80 font-bold",
        professional:
          "border-transparent bg-trust-blue text-white hover:bg-trust-blue/80",
        expertise:
          "border-legal-gold/20 bg-legal-gold/10 text-legal-dark hover:bg-legal-gold/20",
        specialization:
          "border-trust-blue/20 bg-trust-blue/10 text-trust-blue hover:bg-trust-blue/20",
        status:
          "border-green-200 bg-green-100 text-green-800 hover:bg-green-200",
        urgent:
          "border-red-200 bg-red-100 text-red-800 hover:bg-red-200 animate-pulse",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface LegalBadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof legalBadgeVariants> {}

function LegalBadge({ className, variant, ...props }: LegalBadgeProps) {
  return (
    <div className={cn(legalBadgeVariants({ variant }), className)} {...props} />
  )
}

export { LegalBadge, legalBadgeVariants }