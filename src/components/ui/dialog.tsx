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
      "fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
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
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const { translateY, isDragging, isClosing, handlers } = useSwipeToDismiss(
    () => closeRef.current?.click(),
    swipeToDismiss,
  );

  // Animation: drag sırasında transition yok; bırakınca spring back; kapanırken hızlı slide
  const transformStyle: React.CSSProperties = translateY !== 0
    ? {
        transform: `translateY(${translateY}px)`,
        transition: isDragging
          ? "none"
          : isClosing
            ? "transform 220ms cubic-bezier(0.32, 0.72, 0, 1)"
            : "transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1)", // spring-back
        willChange: "transform",
      }
    : {};

  return (
    <DialogPortal>
      <DialogOverlay
        style={
          // Drag/closing sırasında overlay opaklığını dinamik ayarla — akıcı feedback
          translateY > 0
            ? { opacity: Math.max(0, 1 - translateY / 600), transition: isDragging ? "none" : "opacity 220ms" }
            : undefined
        }
      />
      <DialogPrimitive.Content
        ref={ref}
        className={cn(
          // Masaüstü (md+): merkez modal
          "fixed z-50 grid gap-4 border bg-background shadow-lg duration-200",
          "md:left-1/2 md:top-1/2 md:w-[calc(100%-2rem)] md:max-w-lg md:max-h-[85vh] md:overflow-y-auto md:-translate-x-1/2 md:-translate-y-1/2 md:p-6 md:rounded-lg",
          "md:data-[state=open]:animate-in md:data-[state=closed]:animate-out md:data-[state=closed]:fade-out-0 md:data-[state=open]:fade-in-0 md:data-[state=closed]:zoom-out-95 md:data-[state=open]:zoom-in-95 md:data-[state=closed]:slide-out-to-left-1/2 md:data-[state=closed]:slide-out-to-top-[48%] md:data-[state=open]:slide-in-from-left-1/2 md:data-[state=open]:slide-in-from-top-[48%]",
          // Mobil (<md): bottom-sheet — `!` ile kullanıcı sınıflarını ez
          "max-md:!inset-x-0 max-md:!bottom-0 max-md:!top-auto max-md:!left-0 max-md:!right-0 max-md:!translate-x-0 max-md:!translate-y-0 max-md:!w-full max-md:!max-w-full max-md:!h-auto max-md:!max-h-[90vh] max-md:!overflow-y-auto max-md:!rounded-t-2xl max-md:!rounded-b-none max-md:!border-x-0 max-md:!border-b-0 max-md:!px-4 max-md:!pt-1 max-md:!pb-[max(1rem,env(safe-area-inset-bottom))] max-md:!gap-3",
          "max-md:data-[state=open]:animate-in max-md:data-[state=closed]:animate-out max-md:data-[state=closed]:fade-out-0 max-md:data-[state=open]:fade-in-0 max-md:data-[state=closed]:slide-out-to-bottom max-md:data-[state=open]:slide-in-from-bottom",
          // Mobilde başlık alanı için tipografi normalize
          "max-md:[&_h2]:text-base max-md:[&_h2]:leading-snug",
          // overscroll davranışı: aşağı çekince sayfa kaymasın
          "max-md:[overscroll-behavior:contain] max-md:[touch-action:pan-y]",
          className
        )}
        style={transformStyle}
        {...handlers}
        {...props}
      >
        {/* Mobil drag handle — erişilebilirlik için button rolü ve label */}
        {showDragHandle && (
          <button
            type="button"
            aria-label="Pencereyi aşağı sürükleyerek kapat"
            onClick={() => closeRef.current?.click()}
            className="md:hidden mx-auto mt-1.5 mb-0.5 h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/40 hover:bg-muted-foreground/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        )}
        {children}
        {/* Hidden close — swipe ve drag-handle ile programatik kapatma */}
        <DialogPrimitive.Close
          ref={closeRef}
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
        />
        {showCloseButton && (
          <DialogPrimitive.Close
            aria-label="Kapat"
            className="absolute right-3 top-3 md:right-4 md:top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground"
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Kapat</span>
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
      "max-md:pt-1 max-md:pb-1 max-md:pr-8", // X butonuna yer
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
      // Mobilde butonlar alta sticky + tam genişlik + büyük dokunma alanı
      "max-md:sticky max-md:bottom-0 max-md:bg-background max-md:pt-3 max-md:-mx-4 max-md:px-4 max-md:pb-1 max-md:border-t max-md:border-border/50",
      "max-md:[&>button]:w-full max-md:[&>button]:min-h-[44px] max-md:[&>button]:text-sm max-md:[&>button]:font-medium",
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
    className={cn("text-xs md:text-sm text-muted-foreground leading-relaxed", className)}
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
