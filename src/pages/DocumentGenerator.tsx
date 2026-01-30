import React, { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, FileText, FileSignature, Scale, Globe, GraduationCap, Users } from "lucide-react";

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
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8 pt-24">
        {/* Disclaimer */}
        <Alert className="mb-6 border-amber-500/50 bg-amber-500/10">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <AlertTitle className="text-amber-500">Önemli Hukuki Uyarı</AlertTitle>
          <AlertDescription className="text-muted-foreground">
            Bu modül bilgilendirme ve taslak oluşturma amaçlıdır. Oluşturulan tüm belgeler yardımcı araç 
            niteliğindedir ve mutlaka avukat tarafından incelenmeli ve düzenlenmelidir. 
            Kesin hukuki değerlendirme için profesyonel danışmanlık alınız.
          </AlertDescription>
        </Alert>

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-xl bg-primary/10">
              <Scale className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Dilekçe & Sözleşme Oluşturucu</h1>
              <p className="text-muted-foreground">AI destekli hukuki belge taslakları ve analizler</p>
            </div>
          </div>
        </div>

        {/* Module Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 h-auto p-1 bg-muted/50">
            {modules.map((module) => (
              <TabsTrigger 
                key={module.id} 
                value={module.id}
                className="flex flex-col items-center gap-1 py-3 px-2 data-[state=active]:bg-background"
              >
                {module.icon}
                <span className="text-xs font-medium text-center leading-tight">{module.title}</span>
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
