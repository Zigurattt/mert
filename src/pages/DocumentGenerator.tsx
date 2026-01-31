import React, { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, FileText, FileSignature, Globe, GraduationCap, Users } from "lucide-react";

// Sub-components
import PetitionModule from "@/components/legal-tools/PetitionModule";
import ContractModule from "@/components/legal-tools/ContractModule";
import MediationModule from "@/components/legal-tools/MediationModule";
import AcademicNoteModule from "@/components/legal-tools/AcademicNoteModule";
import LegalTranslationModule from "@/components/legal-tools/LegalTranslationModule";

const DocumentGenerator = () => {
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
    },
    {
      id: "mediation",
      title: "Arabuluculuk",
      icon: <Users className="h-5 w-5" />,
      description: "Arabuluculuk belgeleri ve tutanak oluşturma"
    },
    {
      id: "academic",
      title: "Akademik Bilgi Notu",
      icon: <GraduationCap className="h-5 w-5" />,
      description: "Konu bazlı hukuki özet ve doktrin araştırması"
    },
    {
      id: "translation",
      title: "Hukuki Çeviri",
      icon: <Globe className="h-5 w-5" />,
      description: "Hukuk terminolojisi odaklı belge çevirisi"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8 pt-24">
        {/* Centered Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            Dilekçe & Sözleşme Oluşturucu
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            UYAP ve TBB uyumlu hukuki belge taslakları oluşturun
          </p>
        </div>

        {/* Legal Disclaimer */}
        <Alert className="mb-6 border-amber-500/50 bg-amber-500/10 max-w-4xl mx-auto">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <AlertDescription className="text-muted-foreground text-sm">
            <strong className="text-amber-600 dark:text-amber-400">Önemli Hukuki Uyarı:</strong> Bu modül bilgilendirme ve taslak oluşturma amaçlıdır. 
            Oluşturulan tüm belgeler yardımcı araç niteliğindedir ve mutlaka avukat tarafından incelenmeli ve düzenlenmelidir.
          </AlertDescription>
        </Alert>

        {/* Module Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="flex flex-wrap justify-center gap-1 h-auto p-1.5 bg-muted/50 rounded-xl max-w-4xl mx-auto">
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
          <TabsContent value="petition">
            <PetitionModule />
          </TabsContent>

          <TabsContent value="contract">
            <ContractModule />
          </TabsContent>

          <TabsContent value="mediation">
            <MediationModule />
          </TabsContent>

          <TabsContent value="academic">
            <AcademicNoteModule />
          </TabsContent>

          <TabsContent value="translation">
            <LegalTranslationModule />
          </TabsContent>
        </Tabs>
      </main>
      
      <Footer />
    </div>
  );
};

export default DocumentGenerator;
