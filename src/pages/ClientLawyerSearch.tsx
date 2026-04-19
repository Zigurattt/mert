import { useState } from "react";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { IconTabs, IconTabsList, IconTabsContent, type TabItem } from "@/components/ui/icon-tabs";
import { Search, Heart } from "lucide-react";
import SavedLawyersPanel from "@/components/SavedLawyersPanel";
import LawyerSearch from "@/pages/LawyerSearch";
import { ClientSidebar } from "@/components/ClientSidebar";

const ClientLawyerSearch = () => {
  const [searchTab, setSearchTab] = useState("arama");

  const searchTabItems: TabItem[] = [
    { value: "arama", label: "Arama", icon: <Search className="h-4 w-4" /> },
    { value: "kaydedilenler", label: "Kaydedilenler", icon: <Heart className="h-4 w-4" /> },
  ];

  return (
    <MeshGradientBackground className="min-h-screen">
      <div className="min-h-screen bg-transparent flex flex-col pt-16">
        <Header />
        <div className="flex min-h-screen w-full">
          <div><ClientSidebar /></div>
          <div className="flex-1 flex flex-col w-full min-w-0">
            <div className="container mx-auto px-4 pt-6 pb-20 lg:pb-8">
              <div className="max-w-7xl mx-auto">
                <motion.section
                  className="mb-6 text-center"
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                >
                  <motion.h1
                    className="text-2xl sm:text-3xl font-bold text-foreground mb-2 flex items-center justify-center gap-2"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.2, type: "spring", stiffness: 200 }}
                  >
                    <motion.span
                      initial={{ rotate: -20, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      transition={{ duration: 0.4, delay: 0.3 }}
                    >
                      <Search className="w-6 h-6 text-primary" />
                    </motion.span>
                    Avukat Arama
                  </motion.h1>
                  <motion.p
                    className="text-muted-foreground text-sm"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.4 }}
                  >
                    Kriterlerinize uygun hukuk profesyonellerini keşfedin.
                  </motion.p>
                </motion.section>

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
            </div>
          </div>
        </div>
        <Footer />
      </div>
    </MeshGradientBackground>
  );
};

export default ClientLawyerSearch;
