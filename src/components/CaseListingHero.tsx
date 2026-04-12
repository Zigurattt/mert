import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Gavel, Users, DollarSign, Clock, TrendingUp, Search } from "lucide-react";
import { Link } from "react-router-dom";

const CaseListingHero = () => {
  return (
    <section className="py-8 sm:py-12 md:py-16 bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <div className="container mx-auto px-3 sm:px-4">
        <div className="grid lg:grid-cols-2 gap-6 sm:gap-8 md:gap-12 items-center">
          <div className="order-1">
            <Badge variant="secondary" className="mb-2 sm:mb-3 text-xs sm:text-sm">
              Yeni Özellik: Dava İlan Sistemi
            </Badge>
            <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4 leading-tight">
              Davanızı İlan Açın,<br />
              <span className="text-primary">En İyi Teklifi Alın</span>
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-muted-foreground mb-4 sm:mb-6 leading-relaxed">
              Artık sadece avukat aramıyoruz - davanızı ilan açarak serbest piyasadaki 
              tüm avukatlarımızın size başvuru yapmasını sağlayın. Rekabet ortamında 
              en uygun fiyat ve en deneyimli avukatı seçin.
            </p>
            
            <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
              <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-0">
                <div className="w-7 h-7 sm:w-8 sm:h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <Gavel className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm sm:text-base">Davanızı Açıklayın</h4>
                  <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">Dava detaylarınızı ve bütçenizi belirtin</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-0">
                <div className="w-7 h-7 sm:w-8 sm:h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm sm:text-base">Avukatların Başvurusunu Bekleyin</h4>
                  <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">Uzman avukatlar davanıza başvuru yapacak</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-0">
                <div className="w-7 h-7 sm:w-8 sm:h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <DollarSign className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm sm:text-base">En İyi Teklifi Seçin</h4>
                  <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">Deneyim ve fiyat karşılaştırması yaparak karar verin</p>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
              <Link to="/auth" className="w-full sm:w-auto">
                <Button size="default" className="w-full sm:w-auto text-sm sm:text-base py-2.5 sm:py-3">
                  Hemen Dava İlanı Ver
                </Button>
              </Link>
              <Link to="/avukat-ara" className="w-full sm:w-auto">
                <Button variant="outline" size="default" className="w-full sm:w-auto text-sm sm:text-base py-2.5 sm:py-3">
                  <Search className="w-4 h-4 mr-2" />
                  Avukat Ara
                </Button>
              </Link>
            </div>
          </div>
          
          <div className="order-2 space-y-3 sm:space-y-4 md:space-y-6">
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader className="p-3 sm:p-4 md:p-6 pb-2 sm:pb-3">
                <CardTitle className="flex items-center gap-2 text-sm sm:text-base md:text-lg">
                  <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                  Hızlı Süreç
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3 sm:p-4 md:p-6 pt-0 sm:pt-0">
                <p className="text-muted-foreground text-xs sm:text-sm">
                  Günde sadece 1 ilan açabilirsiniz. Bu sayede kaliteli ve ciddi 
                  başvurular alırsınız.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-accent/20 bg-accent/5">
              <CardHeader className="p-3 sm:p-4 md:p-6 pb-2 sm:pb-3">
                <CardTitle className="flex items-center gap-2 text-sm sm:text-base md:text-lg">
                  <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
                  Rekabetçi Fiyatlar
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3 sm:p-4 md:p-6 pt-0 sm:pt-0">
                <p className="text-muted-foreground text-xs sm:text-sm">
                  Minimum fiyat garantisi ile başlayıp, rekabet ortamında 
                  en uygun teklifi alın.
                </p>
              </CardContent>
            </Card>
            
            <div className="grid grid-cols-2 gap-2 sm:gap-4">
              <div className="text-center p-2 sm:p-4 bg-card rounded-lg border">
                <div className="text-lg sm:text-2xl font-bold text-primary mb-0.5 sm:mb-1">500+</div>
                <div className="text-xs sm:text-sm text-muted-foreground">Aktif Avukat</div>
              </div>
              <div className="text-center p-2 sm:p-4 bg-card rounded-lg border">
                <div className="text-lg sm:text-2xl font-bold text-primary mb-0.5 sm:mb-1">95%</div>
                <div className="text-xs sm:text-sm text-muted-foreground">Başarı Oranı</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CaseListingHero;