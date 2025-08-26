import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";

const PlatformTabs = () => {
  return (
    <section className="py-16 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Platformumuz Her İki Taraf İçin Tasarlandı
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Avukatımdan, hem hukuk profesyonelleri hem de müvekkiller için şeffaf, güvenli ve verimli bir dijital deneyim sunar.
          </p>
        </div>

        <Tabs defaultValue="lawyers" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
            <TabsTrigger value="lawyers">Avukatlarımız İçin</TabsTrigger>
            <TabsTrigger value="clients">Müvekkilerimiz İçin</TabsTrigger>
          </TabsList>
          
          <TabsContent value="lawyers" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="space-y-6">
                <div className="bg-primary/5 p-2 rounded-lg inline-block">
                  <span className="text-sm font-medium text-primary">Özellik 1</span>
                </div>
                <h3 className="text-2xl font-bold text-foreground">
                  Talep Yönetim Paneli
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Size gelen yeni danışmanlık taleplerini Kanban panosu üzerinde görüntüleyin, 
                  'Görüşmede' veya 'Tamamlandı' gibi durumları sürükle-bırak ile kolayca yönetin.
                </p>
              </div>
              <div className="bg-muted/50 rounded-lg p-6 h-80 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary/20 rounded-full mx-auto mb-4 flex items-center justify-center">
                    📊
                  </div>
                  <p className="text-sm text-muted-foreground">Analytics Dashboard</p>
                </div>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="clients" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="space-y-6">
                <div className="bg-primary/5 p-2 rounded-lg inline-block">
                  <span className="text-sm font-medium text-primary">Özellik 1</span>
                </div>
                <h3 className="text-2xl font-bold text-foreground">
                  Akıllı Avukat Eşleştirme
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Hukuki ihtiyacınızı tanımlayın, algoritmanız size en uygun avukatları 
                  deneyim, uzmanlık ve konum kriterlerine göre önersin.
                </p>
              </div>
              <div className="bg-muted/50 rounded-lg p-6 h-80 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary/20 rounded-full mx-auto mb-4 flex items-center justify-center">
                    🔍
                  </div>
                  <p className="text-sm text-muted-foreground">Smart Matching</p>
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