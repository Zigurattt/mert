import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { useTestMode } from "@/contexts/TestModeContext";
import { IconTabs, IconTabsList, IconTabsContent, type TabItem } from "@/components/ui/icon-tabs";
import { Scale, PlusCircle, FileText } from "lucide-react";
import { CaseTracker } from "@/components/DashboardExtensions";
import CaseListingForm from "@/components/CaseListingForm";
import CaseListings from "@/components/CaseListings";
import { ClientSidebar } from "@/components/ClientSidebar";

const ClientCases = () => {
  const { isTestMode, toggleTestMode } = useTestMode();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") || "aktif";
  const [casesTab, setCasesTab] = useState(initialTab);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t && t !== casesTab) setCasesTab(t);
  }, [searchParams]);

  const handleTabChange = (val: string) => {
    setCasesTab(val);
    setSearchParams(val === "aktif" ? {} : { tab: val });
  };

  const casesTabItems: TabItem[] = [
    { value: "aktif", label: "Aktif Davalar", icon: <Scale className="h-4 w-4" /> },
    { value: "yeni-ilan", label: "Yeni İlan", icon: <PlusCircle className="h-4 w-4" /> },
    { value: "ilanlarim", label: "İlanlarım", icon: <FileText className="h-4 w-4" /> },
  ];

  return (
    <MeshGradientBackground className="min-h-screen">
      <div className="min-h-screen bg-transparent flex flex-col pt-16">
        <Header />
        <div className="flex min-h-screen w-full">
          <div><ClientSidebar /></div>
          <div className="flex-1 flex flex-col w-full min-w-0">
            <div className="container mx-auto px-4 pt-6 pb-20 lg:pb-8">
              <div className="max-w-5xl mx-auto">
                <section className="mb-6 text-center">
                  <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 flex items-center justify-center gap-2">
                    <Scale className="w-6 h-6 text-primary" />
                    Davalarım
                  </h1>
                  <p className="text-muted-foreground text-sm">Dava ilanlarınızı, ilerleyişinizi ve takip süreçlerinizi yönetin.</p>
                </section>

                <IconTabs value={casesTab} onValueChange={handleTabChange}>
                  <IconTabsList
                    items={casesTabItems}
                    selectedValue={casesTab}
                    onValueChange={handleTabChange}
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
            </div>
          </div>
        </div>
        <Footer />
      </div>
    </MeshGradientBackground>
  );
};

export default ClientCases;
