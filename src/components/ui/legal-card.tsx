import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const legalCardVariants = cva(
  "rounded-lg border bg-card text-card-foreground shadow-sm transition-all duration-300",
  {
    variants: {
      variant: {
        default: "border-border hover:shadow-md",
        legal: "border-legal-gold/20 bg-gradient-to-br from-legal-light to-white hover:shadow-lg hover:border-legal-gold/40",
        professional: "border-trust-blue/20 bg-gradient-to-br from-blue-50 to-white hover:shadow-lg hover:border-trust-blue/40",
        consultation: "border-accent/20 bg-gradient-to-br from-accent/5 to-white hover:shadow-lg hover:border-accent/40",
        pricing: "border-legal-gold/30 bg-white hover:shadow-xl hover:border-legal-gold/60 hover:scale-105",
      }
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface LegalCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof legalCardVariants> {}

const LegalCard = React.forwardRef<HTMLDivElement, LegalCardProps>(
  ({ className, variant, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(legalCardVariants({ variant, className }))}
      {...props}
    />
  )
)
LegalCard.displayName = "LegalCard"

const LegalCardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
))
LegalCardHeader.displayName = "LegalCardHeader"

const LegalCardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-2xl font-semibold leading-none tracking-tight text-legal-dark",
      className
    )}
    {...props}
  />
))
LegalCardTitle.displayName = "LegalCardTitle"

const LegalCardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-professional-gray", className)}
    {...props}
  />
))
LegalCardDescription.displayName = "LegalCardDescription"

const LegalCardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
))
LegalCardContent.displayName = "LegalCardContent"

const LegalCardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
))
LegalCardFooter.displayName = "LegalCardFooter"

export { 
  LegalCard, 
  LegalCardHeader, 
  LegalCardFooter, 
  LegalCardTitle, 
  LegalCardDescription, 
  LegalCardContent,
  legalCardVariants
}