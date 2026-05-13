// Tema Toggle — Sun/Moon ikonu ile açık/koyu mod arasında geçiş.
// `next-themes` kullanır; SSR güvenli (mounted gate).
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  variant?: "icon" | "menu-item";
  className?: string;
}

export const ThemeToggle = ({ variant = "icon", className }: ThemeToggleProps) => {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const current = (mounted ? (resolvedTheme || theme) : "light") as "light" | "dark";
  const next = current === "dark" ? "light" : "dark";

  if (variant === "menu-item") {
    return (
      <button
        type="button"
        onClick={() => setTheme(next)}
        className={cn(
          "flex items-center w-full gap-2 px-2 py-1.5 text-sm rounded-sm hover:bg-accent hover:text-accent-foreground transition-colors",
          className,
        )}
        aria-label="Temayı değiştir"
      >
        {current === "dark" ? (
          <Sun className="w-4 h-4" />
        ) : (
          <Moon className="w-4 h-4" />
        )}
        <span>Tema: {current === "dark" ? "Koyu" : "Açık"}</span>
        <span className="ml-auto text-xs text-muted-foreground">{current === "dark" ? "→ Açık" : "→ Koyu"}</span>
      </button>
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={() => setTheme(next)}
      aria-label="Temayı değiştir"
      className={cn("h-9 w-9 text-muted-foreground hover:text-foreground", className)}
    >
      {current === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </Button>
  );
};

export default ThemeToggle;
