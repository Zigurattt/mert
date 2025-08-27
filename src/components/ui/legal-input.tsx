import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const legalInputVariants = cva(
  "flex w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm transition-all duration-300",
  {
    variants: {
      variant: {
        default: "h-10",
        legal: "h-12 border-legal-gold/30 focus-visible:ring-legal-gold focus-visible:border-legal-gold shadow-sm hover:shadow-md",
        professional: "h-11 border-trust-blue/30 focus-visible:ring-trust-blue focus-visible:border-trust-blue",
        search: "h-14 text-lg border-legal-gold/40 focus-visible:ring-legal-gold focus-visible:border-legal-gold shadow-lg",
      },
      inputSize: {
        sm: "h-8 text-xs",
        default: "h-10",
        lg: "h-12 text-lg",
        xl: "h-14 text-xl",
      }
    },
    defaultVariants: {
      variant: "default",
      inputSize: "default",
    },
  }
)

export interface LegalInputProps
  extends React.InputHTMLAttributes<HTMLInputElement>,
    VariantProps<typeof legalInputVariants> {}

const LegalInput = React.forwardRef<HTMLInputElement, LegalInputProps>(
  ({ className, variant, inputSize, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(legalInputVariants({ variant, inputSize, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
LegalInput.displayName = "LegalInput"

export { LegalInput, legalInputVariants }