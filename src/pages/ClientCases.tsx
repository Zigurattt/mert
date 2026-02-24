import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { useTestMode } from "@/contexts/TestModeContext";
import { IconTabs, IconTabsList, IconTabsContent, type TabItem } from "@/components/ui/icon-tabs";
import { Scale, PlusCircle, FileText } from "lucide-react";
import { CaseTracker } from "@/components/DashboardExtensions";
import CaseListingForm from "@/components/CaseListingForm";
import CaseListings from "@/components/CaseListings";

const ClientCases = () => {
  const { isTestMode, toggleTestMode } = useTestMode();
  const [casesTab, setCasesTab] = useState("aktif");

  const casesTabItems: TabItem[] = [
    { value: "aktif", label: "Aktif Davalar", icon: <Scale className="h-4 w-4" /> },
    { value: "yeni-ilan", label: "Yeni İlan", icon: <PlusCircle className="h-4 w-4" /> },
    { value: "ilanlarim", label: "İlanlarım", icon: <FileText className="h-4 w-4" /> },
  ];

  return (
    <MeshGradientBackground>
      <Header />
      <main className="container mx-auto px-4 pt-20 pb-20 lg:pb-8">
        <div className="max-w-5xl mx-auto">
          <section className="mb-6 text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 flex items-center justify-center gap-2">
              <Scale className="w-6 h-6 text-primary" />
              Davalarım
            </h1>
            <p className="text-muted-foreground text-sm">Dava ilanlarınızı, ilerleyişinizi ve takip süreçlerinizi yönetin.</p>
            <button onClick={toggleTestMode} className={`mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all ${isTestMode ? "bg-primary/10 text-primary border-primary/30" : "bg-muted/50 text-muted-foreground border-border hover:bg-muted"}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isTestMode ? "bg-primary animate-pulse" : "bg-muted-foreground/40"}`} />
              {isTestMode ? "Demo Modu Açık" : "Demo Modu"}
            </button>
          </section>

          <IconTabs value={casesTab} onValueChange={setCasesTab}>
            <IconTabsList
              items={casesTabItems}
              selectedValue={casesTab}
              onValueChange={setCasesTab}
            />

            <IconTabsContent value="aktif">
              <CaseTracker />
            </IconTabsContent>

            <IconTabsContent value="yeni-ilan">
              <CaseListingForm />
            </IconTabsContent>

            <IconTabsContent value="ilanlarim">
              <CaseListings userType="client" />
            </IconTabsContent>
          </IconTabs>
        </div>
      </main>
      <Footer />
    </MeshGradientBackground>
  );
};

export default ClientCases;
