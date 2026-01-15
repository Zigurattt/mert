import React from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface InteractiveHoverButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  text?: string;
}

const InteractiveHoverButton = React.forwardRef<
  HTMLButtonElement,
  InteractiveHoverButtonProps
>(({ text = "Button", className, ...props }, ref) => {
  return (
    <button
      ref={ref}
      className={cn(
        "group relative w-44 cursor-pointer overflow-hidden rounded-lg bg-black p-3 text-center font-semibold text-white shadow-md hover:shadow-lg hover:bg-white hover:text-black transition-all duration-150",
        className,
      )}
      {...props}
    >
      <span className="flex items-center justify-center gap-2 text-sm">
        <Search className="h-4 w-4" />
        {text}
      </span>
    </button>
  );
});

InteractiveHoverButton.displayName = "InteractiveHoverButton";

export { InteractiveHoverButton };
