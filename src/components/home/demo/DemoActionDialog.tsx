import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { DEMO_ACTIONS } from "./demoActions";

interface Props {
  actionId: string | null;
  onClose: () => void;
}

export function DemoActionDialog({ actionId, onClose }: Props) {
  const action = actionId ? DEMO_ACTIONS[actionId] : null;
  const Icon = action?.icon;

  return (
    <Dialog open={!!action} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              {Icon && <Icon className="h-5 w-5 text-primary" />}
            </div>
            <DialogTitle className="text-left">{action?.title}</DialogTitle>
          </div>
          <DialogDescription className="text-left text-sm leading-relaxed pt-1">
            {action?.description}
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-md bg-muted/40 border border-border/50 px-3 py-2 text-xs text-muted-foreground">
          Bu, ana sayfadaki interaktif demo önizlemesidir. Gerçek işlemleri yapmak için ücretsiz hesap oluşturun.
        </div>
        <DialogFooter className="sm:justify-between gap-2">
          <Button variant="ghost" onClick={onClose}>Kapat</Button>
          <Link to="/auth" onClick={onClose}>
            <Button className="gap-2 w-full sm:w-auto">
              Hesap aç ve dene <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
