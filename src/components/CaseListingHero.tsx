import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Gavel, Users, DollarSign, Clock, TrendingUp, Search } from "lucide-react";
import { Link } from "react-router-dom";

const CaseListingHero = () => {
  return (
    <section className="py-16 bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <Badge variant="secondary" className="mb-4">
              Yeni Özellik: Dava İlan Sistemi
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Davanızı İlan Açın,<br />
              <span className="text-primary">En İyi Teklifi Alın</span>
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Artık sadece avukat aramıyoruz - davanızı ilan açarak serbest piyasadaki 
              tüm avukatlarımızın size başvuru yapmasını sağlayın. Rekabet ortamında 
              en uygun fiyat ve en deneyimli avukatı seçin.
            </p>
            
            <div className="space-y-4 mb-8">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <Gavel className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold">Davanızı Açıklayın</h4>
                  <p className="text-sm text-muted-foreground">Dava detaylarınızı ve bütçenizi belirtin</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <Users className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold">Avukatların Başvurusunu Bekleyin</h4>
                  <p className="text-sm text-muted-foreground">Uzman avukatlar davanıza başvuru yapacak</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <DollarSign className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold">En İyi Teklifi Seçin</h4>
                  <p className="text-sm text-muted-foreground">Deneyim ve fiyat karşılaştırması yaparak karar verin</p>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/auth">
                <Button size="lg" className="w-full sm:w-auto">
                  Hemen Dava İlanı Ver
                </Button>
              </Link>
              <Link to="/avukat-ara">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  <Search className="w-4 h-4 mr-2" />
                  Avukat Ara
                </Button>
              </Link>
            </div>
          </div>
          
          <div className="space-y-6">
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  Hızlı Süreç
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Günde sadece 1 ilan açabilirsiniz. Bu sayede kaliteli ve ciddi 
                  başvurular alırsınız.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-accent/20 bg-accent/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-accent" />
                  Rekabetçi Fiyatlar
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Minimum fiyat garantisi ile başlayıp, rekabet ortamında 
                  en uygun teklifi alın.
                </p>
              </CardContent>
            </Card>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-card rounded-lg border">
                <div className="text-2xl font-bold text-primary mb-1">500+</div>
                <div className="text-sm text-muted-foreground">Aktif Avukat</div>
              </div>
              <div className="text-center p-4 bg-card rounded-lg border">
                <div className="text-2xl font-bold text-primary mb-1">95%</div>
                <div className="text-sm text-muted-foreground">Başarı Oranı</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CaseListingHero;