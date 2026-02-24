import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { IconTabs, IconTabsList, IconTabsContent, type TabItem } from "@/components/ui/icon-tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, Heart, ChevronUp } from "lucide-react";
import SearchForm from "@/components/SearchForm";
import SavedLawyersPanel from "@/components/SavedLawyersPanel";
import LawyerSearch from "@/pages/LawyerSearch";

const ClientLawyerSearch = () => {
  const [searchTab, setSearchTab] = useState("arama");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const searchTabItems: TabItem[] = [
    { value: "arama", label: "Arama", icon: <Search className="h-4 w-4" /> },
    { value: "kaydedilenler", label: "Kaydedilenler", icon: <Heart className="h-4 w-4" /> },
  ];

  return (
    <MeshGradientBackground>
      <Header />
      <main className="container mx-auto px-4 pt-20 pb-20 lg:pb-8">
        <div className="max-w-5xl mx-auto">
          <section className="mb-6 text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 flex items-center justify-center gap-2">
              <Search className="w-6 h-6 text-orange-500" />
              Avukat Ara
            </h1>
            <p className="text-muted-foreground text-sm">İhtiyacınıza uygun avukatı bulun veya kaydedilenlerinize göz atın.</p>
          </section>

          <IconTabs value={searchTab} onValueChange={setSearchTab}>
            <IconTabsList
              items={searchTabItems}
              selectedValue={searchTab}
              onValueChange={setSearchTab}
            />

            <IconTabsContent value="arama">
              {!showAdvanced ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Avukat Ara</CardTitle>
                    <CardDescription>İhtiyacınıza uygun avukatı bulun</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <SearchForm />
                    <div className="mt-4">
                      <Button onClick={() => setShowAdvanced(true)} className="w-full" size="lg">
                        Gelişmiş Arama
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
              <div className="space-y-4">
                  <div className="flex items-center justify-between bg-muted/50 rounded-lg px-4 py-3 border border-border/50">
                    <div>
                      <p className="text-sm font-medium text-foreground">Gelişmiş Arama Aktif</p>
                      <p className="text-xs text-muted-foreground">Detaylı filtreler ve AAÜT bazlı fiyatlandırma ile arama yapıyorsunuz</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setShowAdvanced(false)} className="shrink-0 gap-1.5 border-border hover:bg-background">
                      <ChevronUp className="h-3.5 w-3.5" />
                      Basit Arama
                    </Button>
                  </div>
                  <LawyerSearch embedded />
                </div>
              )}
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
