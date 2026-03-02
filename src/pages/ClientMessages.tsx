import { useState, useEffect, useRef } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { useAuth } from "@/contexts/AuthContext";
import { useTestMode, MOCK_CLIENT_APPOINTMENTS } from "@/contexts/TestModeContext";
import { supabase } from "@/integrations/supabase/client";
import { MessageSquare } from "lucide-react";
import ClientMessagesPanel from "@/components/ClientMessagesPanel";
import { Card, CardContent } from "@/components/ui/card";
import { generateDemoMeetingsForPanel } from "@/utils/demoDataGenerator";

const ClientMessages = () => {
  const { user } = useAuth();
  const { isTestMode, toggleTestMode } = useTestMode();
  const [clientId, setClientId] = useState<string | null>(null);
  const [clientName, setClientName] = useState("");

  useEffect(() => {
    if (isTestMode) {
      setClientId("test-client-1");
      setClientName("Test Müvekkil");
      return;
    }
    if (!user) return;
    const fetch = async () => {
      const { data } = await supabase.from("clients").select("id, name").eq("user_id", user.id).maybeSingle();
      if (data) { setClientId(data.id); setClientName(data.name); }
    };
    fetch();
  }, [user, isTestMode]);

  return (
    <MeshGradientBackground>
      <Header />
      <main className="container mx-auto px-4 pt-20 pb-20 lg:pb-8">
        <div className="max-w-5xl mx-auto">
          <section className="mb-6 text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 flex items-center justify-center gap-2">
              <MessageSquare className="w-6 h-6 text-fuchsia-500" />
              Mesajlar
            </h1>
            <p className="text-muted-foreground text-sm">Avukatlarınızla güvenli mesajlaşma ve belge paylaşımı.</p>
            <button onClick={toggleTestMode} className={`mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all ${isTestMode ? "bg-primary/10 text-primary border-primary/30" : "bg-muted/50 text-muted-foreground border-border hover:bg-muted"}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isTestMode ? "bg-primary animate-pulse" : "bg-muted-foreground/40"}`} />
              {isTestMode ? "Demo Modu Açık" : "Demo Modu"}
            </button>
          </section>
          {clientId ? (
            <ClientMessagesPanel clientId={clientId} clientName={clientName} />
          ) : (
            <Card><CardContent className="p-8 text-center text-muted-foreground animate-pulse">Yükleniyor...</CardContent></Card>
          )}
        </div>
      </main>
      <Footer />
    </MeshGradientBackground>
  );
};

export default ClientMessages;
