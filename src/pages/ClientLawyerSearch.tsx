import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { IconTabs, IconTabsList, IconTabsContent, type TabItem } from "@/components/ui/icon-tabs";
import { Search, Heart } from "lucide-react";
import SavedLawyersPanel from "@/components/SavedLawyersPanel";
import LawyerSearch from "@/pages/LawyerSearch";

const ClientLawyerSearch = () => {
  const [searchTab, setSearchTab] = useState("arama");

  const searchTabItems: TabItem[] = [
    { value: "arama", label: "Arama", icon: <Search className="h-4 w-4" /> },
    { value: "kaydedilenler", label: "Kaydedilenler", icon: <Heart className="h-4 w-4" /> },
  ];

  return (
    <MeshGradientBackground>
      <Header />
      <main className="container mx-auto px-4 pt-20 pb-20 lg:pb-8">
        <div className="max-w-7xl mx-auto">
          <section className="mb-6 text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 flex items-center justify-center gap-2">
              <Search className="w-6 h-6 text-orange-500" />
              Avukat Arama Sonuçları
            </h1>
            <p className="text-muted-foreground text-sm">Kriterlerinize uygun hukuk profesyonellerini keşfedin.</p>
          </section>

          <IconTabs value={searchTab} onValueChange={setSearchTab}>
            <IconTabsList
              items={searchTabItems}
              selectedValue={searchTab}
              onValueChange={setSearchTab}
            />

            <IconTabsContent value="arama">
              <LawyerSearch embedded />
            </IconTabsContent>

            <IconTabsContent value="kaydedilenler">
              <SavedLawyersPanel />
            </IconTabsContent>
          </IconTabs>
        </div>
      </main>
      <Footer />
    </MeshGradientBackground>
  );
};

export default ClientLawyerSearch;
