import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertTriangle, Zap } from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

const LawyerEmergencyToggle = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isReady, setIsReady] = useState(false);
  const [suspendedUntil, setSuspendedUntil] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) loadStatus();
  }, [user]);

  const loadStatus = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("lawyers")
      .select("is_emergency_ready, emergency_suspended_until")
      .eq("user_id", user!.id)
      .maybeSingle();

    if (data) {
      setIsReady(!!data.is_emergency_ready);
      setSuspendedUntil(data.emergency_suspended_until);
    }
    setLoading(false);
  };

  const handleSwitchChange = (checked: boolean) => {
    if (checked) {
      setConfirmOpen(true);
    } else {
      void apply(false);
    }
  };

  const apply = async (enabled: boolean) => {
    setSubmitting(true);
    try {
      const { data, error } = await supabase.rpc("toggle_emergency_ready", {
        p_enabled: enabled,
      });
      if (error) throw error;
      const result = Array.isArray(data) ? data[0] : data;
      if (result?.success) {
        setIsReady(!!result.is_ready);
        setSuspendedUntil(result.suspended_until ?? null);
        toast({
          title: enabled ? "🟢 Nöbet Modu Açık" : "Nöbet Modu Kapatıldı",
          description: result.message,
        });
      } else {
        toast({
          title: "İşlem reddedildi",
          description: result?.message ?? "Bilinmeyen hata",
          variant: "destructive",
        });
        setSuspendedUntil(result?.suspended_until ?? null);
      }
    } catch (err: any) {
      toast({ title: "Hata", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
      setConfirmOpen(false);
    }
  };

  if (loading) return null;

  const suspendedActive = suspendedUntil && new Date(suspendedUntil) > new Date();

  return (
    <>
      <div className="flex items-center gap-3 px-4 py-2 rounded-lg border bg-card">
        <div className="relative flex items-center justify-center">
          {isReady && (
            <span className="absolute inline-flex h-3 w-3 rounded-full bg-destructive opacity-75 animate-ping" />
          )}
          <span
            className={`relative inline-flex h-3 w-3 rounded-full ${
              isReady ? "bg-destructive" : "bg-muted-foreground/30"
            }`}
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Zap className={`w-4 h-4 ${isReady ? "text-destructive" : "text-muted-foreground"}`} />
            <p className="text-sm font-semibold leading-tight">
              {isReady ? "Acil Danışmanlık Taleplerine Açık" : "Acil Danışmanlık Modu Kapalı"}
            </p>
          </div>
          {suspendedActive && (
            <p className="text-xs text-destructive mt-0.5">
              Geçici men: {format(new Date(suspendedUntil!), "dd.MM.yyyy HH:mm", { locale: tr })}
            </p>
          )}
        </div>
        <Switch
          checked={isReady}
          onCheckedChange={handleSwitchChange}
          disabled={submitting || !!suspendedActive}
          aria-label="Acil danışmanlık nöbet modu"
        />
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              ÖNEMLİ BİLGİLENDİRME
            </AlertDialogTitle>
            <AlertDialogDescription className="text-foreground/90 leading-relaxed pt-2">
              <strong>Acil Danışmanlık modunu aktif ediyorsunuz.</strong>
              <br />
              <br />
              Bu moddayken gelecek talepleri{" "}
              <strong className="text-destructive">5 dakika içinde kabul</strong> etmeniz ve{" "}
              <strong className="text-destructive">30 dakika içinde görüşmeye başlamanız</strong>{" "}
              beklenmektedir.
              <br />
              <br />
              Haklı bir sebep olmaksızın kabul edilen görüşmeye katılmamak:
              <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
                <li>Platform puanınızın düşmesine</li>
                <li>1. ihlalde 24 saat, 3. ihlalde 7 gün geçici men edilmenize</li>
                <li>Müvekkile otomatik iade işlemine</li>
              </ul>
              sebep olabilir.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>Vazgeç</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                void apply(true);
              }}
              disabled={submitting}
              className="bg-destructive hover:bg-destructive/90"
            >
              Anladım, Nöbete Geç
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default LawyerEmergencyToggle;
