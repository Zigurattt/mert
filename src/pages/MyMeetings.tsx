import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { MeetingsPanel } from "@/components/MeetingsPanel";
import { Loader2, Video } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { PageTour } from "@/components/PageTour";
import { useTestMode } from "@/contexts/TestModeContext";
import { generateDemoMeetingsForPanel } from "@/utils/demoDataGenerator";

const MyMeetings = () => {
  const { user, loading: authLoading } = useAuth();
  const { isTestMode, toggleTestMode } = useTestMode();
  const [role, setRole] = useState<"lawyer" | "client" | null>(null);
  const [entityId, setEntityId] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isTestMode) {
      setRole("lawyer");
      setEntityId("demo-lawyer-1");
      setDisplayName("Demo Avukat");
      setIsLoading(false);
      return;
    }
    // Demo kapalı - sıfırla
    setRole(null);
    setEntityId(null);
    if (!user) return;
    const init = async () => {
      setIsLoading(true);
      const { data: lawyer } = await supabase
        .from("lawyers").select("id, name").eq("user_id", user.id).maybeSingle();
      if (lawyer) {
        setRole("lawyer"); setEntityId(lawyer.id); setDisplayName(lawyer.name || "Avukat");
        setIsLoading(false); return;
      }
      const { data: client } = await supabase
        .from("clients").select("id, name").eq("user_id", user.id).maybeSingle();
      if (client) {
        setRole("client"); setEntityId(client.id); setDisplayName(client.name || "Müvekkil");
      }
      setIsLoading(false);
    };
    init();
  }, [user, isTestMode]);

  if (authLoading || isLoading) {
    return (
      <MeshGradientBackground className="min-h-screen">
        <Header />
        <div className="min-h-screen flex items-center justify-center pt-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </MeshGradientBackground>
    );
  }

  if (!user && !isTestMode) return <Navigate to="/auth" replace />;

  const demoData = isTestMode && role ? generateDemoMeetingsForPanel(role) : null;

  return (
    <MeshGradientBackground className="min-h-screen">
      <PageTour pageKey="myMeetings" />
      <Header />
      <main data-tour="meetings-welcome" className="container mx-auto px-4 pt-20 pb-8 relative z-10 max-w-5xl">
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
              <Video className="h-7 w-7 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
                Görüşmelerim & Randevularım
              </h1>
              <p className="text-muted-foreground text-sm mt-0.5">
                {role === "lawyer"
                  ? "Müvekkillerinizle olan tüm randevu ve görüntülü görüşmelerinizi buradan yönetin."
                  : "Avukatlarınızla olan tüm randevu ve görüntülü görüşmelerinizi buradan takip edin."}
              </p>
              <button
                onClick={toggleTestMode}
                className={`mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                  isTestMode
                    ? "bg-primary/10 text-primary border-primary/30"
                    : "bg-muted/50 text-muted-foreground border-border hover:bg-muted"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isTestMode ? "bg-primary animate-pulse" : "bg-muted-foreground/40"}`} />
                {isTestMode ? "Demo Modu Açık" : "Demo Modu"}
              </button>
            </div>
          </div>
          <Separator className="mt-4" />
        </div>

        {entityId && role ? (
          <div data-tour="meetings-panel">
            <MeetingsPanel
              userRole={role}
              userId={entityId}
              displayName={displayName}
              isDemo={isTestMode}
              demoMeetings={demoData?.meetings}
              demoAppointments={demoData?.appointments}
            />
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            Profil bilgisi bulunamadı.
          </div>
        )}
      </main>
      <Footer />
    </MeshGradientBackground>
  );
};

export default MyMeetings;
