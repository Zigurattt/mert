import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, Heart } from "lucide-react";
import SearchForm from "@/components/SearchForm";
import SavedLawyersPanel from "@/components/SavedLawyersPanel";

const ClientLawyerSearch = () => {
  const navigate = useNavigate();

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

          <Tabs defaultValue="arama" className="w-full">
            <TabsList className="w-full grid grid-cols-2 h-auto mb-4">
              <TabsTrigger value="arama" className="text-xs sm:text-sm py-2.5 gap-1.5">
                <Search className="w-4 h-4" /> Arama
              </TabsTrigger>
              <TabsTrigger value="kaydedilenler" className="text-xs sm:text-sm py-2.5 gap-1.5">
                <Heart className="w-4 h-4" /> Kaydedilenler
              </TabsTrigger>
            </TabsList>

            <TabsContent value="arama">
              <Card>
                <CardHeader>
                  <CardTitle>Avukat Ara</CardTitle>
                  <CardDescription>İhtiyacınıza uygun avukatı bulun</CardDescription>
                </CardHeader>
                <CardContent>
                  <SearchForm />
                  <div className="mt-4">
                    <Button onClick={() => navigate("/avukat-ara")} className="w-full" size="lg">Gelişmiş Arama</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="kaydedilenler">
              <SavedLawyersPanel />
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </MeshGradientBackground>
  );
};

export default ClientLawyerSearch;
