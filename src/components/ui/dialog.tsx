import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"
import { useSwipeToDismiss } from "@/hooks/useSwipeToDismiss"

const Dialog = DialogPrimitive.Root

const DialogTrigger = DialogPrimitive.Trigger

const DialogPortal = DialogPrimitive.Portal

const DialogClose = DialogPrimitive.Close

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className
    )}
    {...props}
  />
))
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName

interface DialogContentProps extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
  showCloseButton?: boolean
  /** Mobilde swipe-down ile kapatma (varsayılan: açık) */
  swipeToDismiss?: boolean
  /** Mobilde drag handle göster (varsayılan: açık) */
  showDragHandle?: boolean
}

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  DialogContentProps
>(({ className, children, showCloseButton = true, swipeToDismiss = true, showDragHandle = true, ...props }, ref) => {
  // Radix'in Dialog.Close.click'i ile akıllı kapatma — onOpenChange'ı tetikler
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const { translateY, handlers } = useSwipeToDismiss(
    () => closeRef.current?.click(),
    swipeToDismiss,
  );

  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        ref={ref}
        className={cn(
          // Masaüstü (md+): mevcut merkez modal davranışı
          "fixed z-50 grid gap-4 border bg-background shadow-lg duration-200",
          "md:left-1/2 md:top-1/2 md:w-[calc(100%-2rem)] md:max-w-lg md:max-h-[85vh] md:overflow-y-auto md:-translate-x-1/2 md:-translate-y-1/2 md:p-6 md:rounded-lg",
          "md:data-[state=open]:animate-in md:data-[state=closed]:animate-out md:data-[state=closed]:fade-out-0 md:data-[state=open]:fade-in-0 md:data-[state=closed]:zoom-out-95 md:data-[state=open]:zoom-in-95 md:data-[state=closed]:slide-out-to-left-1/2 md:data-[state=closed]:slide-out-to-top-[48%] md:data-[state=open]:slide-in-from-left-1/2 md:data-[state=open]:slide-in-from-top-[48%]",
          // Mobil (<md): bottom-sheet — ! ile spesifik kullanıcı sınıflarını ez
          "max-md:!inset-x-0 max-md:!bottom-0 max-md:!top-auto max-md:!left-0 max-md:!right-0 max-md:!translate-x-0 max-md:!translate-y-0 max-md:!w-full max-md:!max-w-full max-md:!h-auto max-md:!max-h-[90vh] max-md:!overflow-y-auto max-md:!rounded-t-2xl max-md:!rounded-b-none max-md:!border-x-0 max-md:!border-b-0 max-md:!px-4 max-md:!pt-2 max-md:!pb-[max(1rem,env(safe-area-inset-bottom))]",
          "max-md:data-[state=open]:animate-in max-md:data-[state=closed]:animate-out max-md:data-[state=closed]:fade-out-0 max-md:data-[state=open]:fade-in-0 max-md:data-[state=closed]:slide-out-to-bottom max-md:data-[state=open]:slide-in-from-bottom",
          // Mobilde başlık tipografisi küçülsün
          "max-md:[&_h2]:text-base max-md:[&_h2]:leading-snug",
          className
        )}
        style={{
          // Mobilde swipe sırasında parmakla beraber hareket
          ...(translateY > 0 ? { transform: `translateY(${translateY}px)`, transition: "none" } : {}),
        }}
        {...handlers}
        {...props}
      >
        {/* Mobil drag handle */}
        {showDragHandle && (
          <div
            aria-hidden="true"
            className="md:hidden mx-auto -mt-1 mb-1 h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30"
          />
        )}
        {children}
        {/* Hidden close button for swipe-to-dismiss */}
        <DialogPrimitive.Close ref={closeRef} className="hidden" aria-hidden="true" tabIndex={-1} />
        {showCloseButton && (
          <DialogPrimitive.Close className="absolute right-3 top-3 md:right-4 md:top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
})
DialogContent.displayName = DialogPrimitive.Content.displayName

const DialogHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col space-y-1 md:space-y-1.5 text-center sm:text-left",
      className
    )}
    {...props}
  />
)
DialogHeader.displayName = "DialogHeader"

const DialogFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:space-x-2 sm:gap-0",
      "max-md:sticky max-md:bottom-0 max-md:bg-background max-md:pt-3 max-md:-mx-4 max-md:px-4 max-md:pb-1 max-md:[&>button]:w-full",
      className
    )}
    {...props}
  />
)
DialogFooter.displayName = "DialogFooter"

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      "text-base md:text-lg font-semibold leading-snug tracking-tight",
      className
    )}
    {...props}
  />
))
DialogTitle.displayName = DialogPrimitive.Title.displayName

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-xs md:text-sm text-muted-foreground", className)}
    {...props}
  />
))
DialogDescription.displayName = DialogPrimitive.Description.displayName

export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
}
