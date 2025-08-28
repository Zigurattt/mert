import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";

const PlatformTabs = () => {
  return (
    <section className="relative py-12 px-4 bg-gradient-to-br from-legal-gold/5 via-trust-blue/5 to-legal-gold/5 backdrop-blur-sm">
      {/* Enhanced gradient overlay for intense transitions */}
      <div className="absolute inset-0 bg-gradient-to-r from-legal-gold/10 via-transparent via-trust-blue/10 to-legal-gold/10 opacity-50"></div>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/10 to-transparent"></div>
      
      <div className="relative container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Platformumuz Her İki Taraf İçin Tasarlandı
          </h2>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            Avukatımdan, hem hukuk profesyonelleri hem de müvekkiller için şeffaf, güvenli ve verimli bir dijital deneyim sunar.
          </p>
        </div>

        <Tabs defaultValue="lawyers" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8 bg-white/10 backdrop-blur-md border-legal-gold/30">
            <TabsTrigger value="lawyers">Avukatlarımız İçin</TabsTrigger>
            <TabsTrigger value="clients">Müvekkilerimiz İçin</TabsTrigger>
          </TabsList>
          
          <TabsContent value="lawyers" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="space-y-6">
                <div className="bg-legal-gold/20 backdrop-blur-sm p-2 rounded-lg inline-block border border-legal-gold/30">
                  <span className="text-sm font-medium text-legal-gold">Özellik 1</span>
                </div>
                <h3 className="text-2xl font-bold text-white">
                  Talep Yönetim Paneli
                </h3>
                <p className="text-white/80 leading-relaxed">
                  Size gelen yeni danışmanlık taleplerini Kanban panosu üzerinde görüntüleyin, 
                  'Görüşmede' veya 'Tamamlandı' gibi durumları sürükle-bırak ile kolayca yönetin.
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-legal-gold/30 rounded-lg p-6 h-80 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-legal-gold/30 rounded-full mx-auto mb-4 flex items-center justify-center">
                    📊
                  </div>
                  <p className="text-sm text-white/70">Analytics Dashboard</p>
                </div>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="clients" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="space-y-6">
                <div className="bg-trust-blue/20 backdrop-blur-sm p-2 rounded-lg inline-block border border-trust-blue/30">
                  <span className="text-sm font-medium text-trust-blue">Özellik 1</span>
                </div>
                <h3 className="text-2xl font-bold text-white">
                  Akıllı Avukat Eşleştirme
                </h3>
                <p className="text-white/80 leading-relaxed">
                  Hukuki ihtiyacınızı tanımlayın, algoritmanız size en uygun avukatları 
                  deneyim, uzmanlık ve konum kriterlerine göre önersin.
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-trust-blue/30 rounded-lg p-6 h-80 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-trust-blue/30 rounded-full mx-auto mb-4 flex items-center justify-center">
                    🔍
                  </div>
                  <p className="text-sm text-white/70">Smart Matching</p>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
};

export default PlatformTabs;