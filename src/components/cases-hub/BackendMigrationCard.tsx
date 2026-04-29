import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Cloud, HardDrive, Loader2, CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import {
  isSupabaseBackend,
  setSupabaseBackend,
  migrateLocalToSupabase,
  type MigrationReport,
} from "./supabaseStorage";

/**
 * Shows backend status (localStorage / Supabase) and a single "Migrate" button
 * that copies all local rows to Supabase and switches the app to backend mode.
 */
export const BackendMigrationCard = ({
  onMigrated,
}: {
  onMigrated?: () => void;
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<MigrationReport | null>(null);
  const [onSupabase, setOnSupabase] = useState(isSupabaseBackend());

  const handleMigrate = async () => {
    if (!user?.id) {
      toast({ title: "Önce giriş yapmalısınız", variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      const r = await migrateLocalToSupabase(user.id);
      setReport(r);
      setOnSupabase(true);
      const total =
        r.hearings.inserted + r.tasks.inserted + r.notes.inserted + r.timeline.inserted;
      toast({
        title: "Backend'e geçiş tamamlandı",
        description: `${total} kayıt Supabase'e taşındı. Artık tüm cihazlarınızdan erişebilirsiniz.`,
      });
      onMigrated?.();
    } catch (e: any) {
      toast({
        title: "Geçiş başarısız",
        description: e.message ?? "Bilinmeyen hata",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRevert = () => {
    setSupabaseBackend(false);
    setOnSupabase(false);
    toast({ title: "Yerel moda geçildi", description: "Veriler bu cihazda saklanacak." });
    onMigrated?.();
  };

  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-primary/10 shrink-0">
          {onSupabase ? (
            <Cloud className="w-5 h-5 text-primary" />
          ) : (
            <HardDrive className="w-5 h-5 text-muted-foreground" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-semibold">
              {onSupabase ? "Bulut depolama aktif" : "Yerel depolama (yalnızca bu cihaz)"}
            </p>
            <Badge variant={onSupabase ? "default" : "secondary"} className="text-[10px]">
              {onSupabase ? "Supabase" : "localStorage"}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {onSupabase
              ? "Duruşma, görev, not ve zaman çizelgesi kayıtlarınız tüm cihazlarınızdan erişilebilir ve KVKK uyumlu olarak şifrelenmiş kanal üzerinden saklanır."
              : "Şu anda kayıtlar yalnızca bu tarayıcıda. Tek butonla bulut depolamaya geçip tüm cihazlarınızdan erişin."}
          </p>

          {!onSupabase && (
            <Button
              size="sm"
              className="mt-3 gap-1.5"
              onClick={handleMigrate}
              disabled={busy}
            >
              {busy ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Taşınıyor…
                </>
              ) : (
                <>
                  Backend'e taşı <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          )}

          {onSupabase && (
            <Button
              size="sm"
              variant="outline"
              className="mt-3"
              onClick={handleRevert}
            >
              Yerel moda geri dön
            </Button>
          )}

          {report && (
            <div className="mt-3 space-y-1 text-xs">
              {(["hearings", "tasks", "notes", "timeline"] as const).map((k) => {
                const r = report[k];
                return (
                  <div key={k} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="capitalize w-24 text-muted-foreground">{k}</span>
                    <span>{r.inserted} taşındı</span>
                    {r.failed > 0 && (
                      <Badge variant="destructive" className="text-[10px]">
                        {r.failed} başarısız
                      </Badge>
                    )}
                  </div>
                );
              })}
              {report.errors.length > 0 && (
                <details className="mt-1">
                  <summary className="text-[11px] text-destructive cursor-pointer flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> Hata detayları (
                    {report.errors.length})
                  </summary>
                  <ul className="mt-1 pl-4 list-disc text-[10px] text-destructive/80 space-y-0.5">
                    {report.errors.slice(0, 5).map((e, i) => (
                      <li key={i}>{e}</li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default BackendMigrationCard;
