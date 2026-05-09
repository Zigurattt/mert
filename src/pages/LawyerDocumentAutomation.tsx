import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, FileText, History } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import DocumentWizard from "@/components/legal-tools/DocumentWizard";
import DocumentHistoryList from "@/components/legal-tools/DocumentHistoryList";
import { getAllTemplates } from "@/constants/documentTemplates";

const LawyerDocumentAutomation = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const templates = getAllTemplates();

  return (
    <MeshGradientBackground>
      <Header />
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" />
            Belge Otomasyonu
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Dava türünü seçin, AI tüm dilekçe ve sözleşmelerinizi AAÜT/UYAP uyumlu üretsin.
          </p>
        </div>

        <Card className="p-6 mb-6 bg-gradient-to-br from-primary/5 to-transparent">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h2 className="font-semibold mb-1">{templates.length}+ hazır belge şablonu</h2>
              <p className="text-xs text-muted-foreground">
                Aile, İş, İcra, Ceza, İdare ve daha fazla — her biri ilgili kanun maddelerine bağlı.
              </p>
            </div>
            <Button onClick={() => setOpen(true)} className="gap-2">
              <Sparkles className="w-4 h-4" /> Yeni Belge Üret
            </Button>
          </div>
        </Card>

        <Tabs defaultValue="templates">
          <TabsList>
            <TabsTrigger value="templates"><FileText className="w-4 h-4 mr-1.5" /> Şablonlar</TabsTrigger>
            <TabsTrigger value="history"><History className="w-4 h-4 mr-1.5" /> Geçmiş</TabsTrigger>
          </TabsList>

          <TabsContent value="templates" className="mt-4">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
              {templates.map((tpl) => (
                <Card key={tpl.id} className="p-4">
                  <div className="flex items-start gap-2 mb-2">
                    <FileText className="w-4 h-4 text-primary mt-0.5" />
                    <div className="flex-1">
                      <h3 className="font-medium text-sm">{tpl.title}</h3>
                      <p className="text-[11px] text-muted-foreground">{tpl.specialization}</p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{tpl.description}</p>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="history" className="mt-4">
            {user?.id ? <DocumentHistoryList lawyerId={user.id} /> : <p className="text-sm text-muted-foreground">Giriş yapın.</p>}
          </TabsContent>
        </Tabs>

        <DocumentWizard open={open} onOpenChange={setOpen} clientId={user?.id} />
      </main>
    </MeshGradientBackground>
  );
};

export default LawyerDocumentAutomation;
