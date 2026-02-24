import { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { MessageSquare } from "lucide-react";
import ClientMessagesPanel from "@/components/ClientMessagesPanel";
import { Card, CardContent } from "@/components/ui/card";

const ClientMessages = () => {
  const { user } = useAuth();
  const [clientId, setClientId] = useState<string | null>(null);
  const [clientName, setClientName] = useState("");

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const { data } = await supabase.from("clients").select("id, name").eq("user_id", user.id).maybeSingle();
      if (data) { setClientId(data.id); setClientName(data.name); }
    };
    fetch();
  }, [user]);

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
