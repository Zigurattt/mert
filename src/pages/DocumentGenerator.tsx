import React, { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, FileText, FileSignature } from "lucide-react";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { PageTour } from "@/components/PageTour";

// Sub-components
import PetitionModule from "@/components/legal-tools/PetitionModule";
import ContractModule from "@/components/legal-tools/ContractModule";

const DocumentGenerator = ({ embedded = false }: { embedded?: boolean }) => {
  const [activeTab, setActiveTab] = useState("petition");

  const modules = [
    {
      id: "petition",
      title: "Dilekçe Oluşturucu",
      icon: <FileText className="h-5 w-5" />,
      description: "İhtarname, dava ve cevap dilekçesi taslakları"
    },
    {
      id: "contract",
      title: "Sözleşme Analizi",
      icon: <FileSignature className="h-5 w-5" />,
      description: "AI destekli sözleşme taslağı ve risk analizi"
    }
  ];

  const content = (
    <div>
      {!embedded && <Header />}
      
      <main className={`container mx-auto px-4 relative z-10 ${embedded ? "py-2" : "py-8 pt-24"}`}>
        <PageTour pageKey="documentGenerator" />
        {/* Centered Header */}
        <div className="text-center mb-8" data-tour="doc-gen-welcome">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            Dilekçe & Sözleşme Oluşturucu
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            UYAP ve TBB uyumlu hukuki belge taslakları oluşturun
          </p>
        </div>

        {/* Legal Disclaimer */}
        <Alert className="mb-6 border-amber-500/50 bg-amber-500/10 backdrop-blur-sm max-w-4xl mx-auto">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <AlertDescription className="text-muted-foreground text-sm">
            <strong className="text-amber-600 dark:text-amber-400">Önemli Hukuki Uyarı:</strong> Bu modül bilgilendirme ve taslak oluşturma amaçlıdır. 
            Oluşturulan tüm belgeler yardımcı araç niteliğindedir ve mutlaka avukat tarafından incelenmeli ve düzenlenmelidir.
          </AlertDescription>
        </Alert>

        {/* Module Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="flex flex-wrap justify-center gap-1 h-auto p-1.5 bg-card/80 backdrop-blur-sm border border-border rounded-xl max-w-3xl mx-auto" data-tour="doc-gen-tabs">
            {modules.map((module) => (
              <TabsTrigger 
                key={module.id} 
                value={module.id}
                className="flex items-center gap-2 py-2.5 px-4 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all"
              >
                {module.icon}
                <span className="text-sm font-medium hidden sm:inline">{module.title}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Module Content */}
          <div className="bg-card/60 backdrop-blur-sm border border-border rounded-xl p-6" data-tour="doc-gen-content">
            <TabsContent value="petition" className="mt-0">
              <PetitionModule />
            </TabsContent>

            <TabsContent value="contract" className="mt-0">
              <ContractModule />
            </TabsContent>
          </div>
        </Tabs>
      </main>
      
      {!embedded && <Footer />}
    </div>
  );

  return embedded ? content : <MeshGradientBackground>{content}</MeshGradientBackground>;
};

export default DocumentGenerator;
