import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  MapPin, 
  Briefcase, 
  Star, 
  Clock, 
  Filter,
  Calendar,
  CheckCircle
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";

const SearchResults = () => {
  const [sortBy, setSortBy] = useState("relevance");

  const mockLawyers = [
    {
      id: 1,
      name: "Av. Mehmet Demir",
      baroNo: "İstanbul Barosu / 12345",
      specializations: ["Ceza Hukuku", "Aile Hukuku"],
      experience: 8,
      city: "İstanbul",
      district: "Beşiktaş",
      rating: 4.8,
      reviewCount: 42,
      isVerified: true,
      availableToday: true,
      services: [
        { name: "Ceza Davası Danışmanlığı", price: "1.500₺", duration: "60 dk" },
        { name: "Boşanma Süreci Rehberliği", price: "2.000₺", duration: "90 dk" }
      ],
      nextAvailable: "Bugün 14:00",
      responseTime: "2 saat içinde"
    },
    {
      id: 2,
      name: "Av. Fatma Kaya",
      baroNo: "İstanbul Barosu / 67890",
      specializations: ["Aile Hukuku", "Miras Hukuku"],
      experience: 12,
      city: "İstanbul",
      district: "Kadıköy",
      rating: 4.9,
      reviewCount: 67,
      isVerified: true,
      availableToday: false,
      services: [
        { name: "Boşanma Davası Temsili", price: "3.000₺", duration: "120 dk" },
        { name: "Miras Paylaşımı Danışmanlığı", price: "1.800₺", duration: "75 dk" }
      ],
      nextAvailable: "Yarın 10:00",
      responseTime: "1 saat içinde"
    },
    {
      id: 3,
      name: "Av. Ali Özkan",
      baroNo: "İstanbul Barosu / 11223",
      specializations: ["İş Hukuku", "Ticaret Hukuku"],
      experience: 6,
      city: "İstanbul",
      district: "Şişli",
      rating: 4.6,
      reviewCount: 28,
      isVerified: true,
      availableToday: true,
      services: [
        { name: "İş Hukuku Danışmanlığı", price: "1.200₺", duration: "45 dk" },
        { name: "Ticaret Sözleşmesi İncelemesi", price: "2.500₺", duration: "90 dk" }
      ],
      nextAvailable: "Bugün 16:30",
      responseTime: "3 saat içinde"
    }
  ];

  return (
    <MeshGradientBackground className="min-h-screen">
      <div className="min-h-screen bg-transparent flex flex-col">
        <Header />
        <div className="container mx-auto px-4 py-8 flex-1">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-4">
              Arama Sonuçları
            </h1>
            <p className="text-muted-foreground">
              Aradığınız kriterlere uygun avukatlar
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Filters Sidebar */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle>Filtreler</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Uzmanlık Alanı</h4>
                    <div className="space-y-2">
                      {["Aile Hukuku", "Ticaret Hukuku", "Ceza Hukuku", "İş Hukuku", "Gayrimenkul Hukuku"].map((specialty) => (
                        <label key={specialty} className="flex items-center space-x-2">
                          <input type="checkbox" className="rounded" />
                          <span className="text-sm">{specialty}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Deneyim</h4>
                    <div className="space-y-2">
                      {["1-5 yıl", "5-10 yıl", "10+ yıl"].map((experience) => (
                        <label key={experience} className="flex items-center space-x-2">
                          <input type="checkbox" className="rounded" />
                          <span className="text-sm">{experience}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Fiyat Aralığı</h4>
                    <div className="space-y-2">
                      {["0-500₺", "500-1000₺", "1000₺+"].map((price) => (
                        <label key={price} className="flex items-center space-x-2">
                          <input type="checkbox" className="rounded" />
                          <span className="text-sm">{price}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Results */}
            <div className="lg:col-span-3">
              <div className="flex items-center justify-between mb-6">
                <p className="text-muted-foreground">{mockLawyers.length} avukat bulundu</p>
                <div className="flex items-center space-x-2">
                  <span className="text-sm">Sırala:</span>
                   <select className="border border-border/50 rounded-xl px-4 py-2 text-sm bg-secondary/50 text-foreground">
                    <option>En uygun</option>
                    <option>En yüksek puan</option>
                    <option>En düşük fiyat</option>
                    <option>En yüksek fiyat</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-6">
                {mockLawyers.map((lawyer) => (
                  <Card key={lawyer.id} className="p-6 card-hover border-border/60">
                    <div className="flex items-start gap-4">
                      <Avatar className="w-16 h-16">
                        <AvatarFallback>{lawyer.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-xl font-bold">{lawyer.name}</h3>
                          {lawyer.isVerified && (
                            <CheckCircle className="w-5 h-5 text-green-500" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{lawyer.baroNo}</p>
                        <div className="flex flex-wrap gap-2 mb-3">
                          {lawyer.specializations.map((spec) => (
                            <Badge key={spec} variant="secondary">{spec}</Badge>
                          ))}
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                          <div className="flex items-center gap-2">
                            <Briefcase className="w-4 h-4 text-muted-foreground" />
                            <span>{lawyer.experience} yıl deneyim</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-muted-foreground" />
                            <span>{lawyer.city}, {lawyer.district}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Star className="w-4 h-4 text-neutral-400" />
                            <span>{lawyer.rating} ({lawyer.reviewCount} değerlendirme)</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span>{lawyer.nextAvailable}</span>
                          </div>
                        </div>
                        <div className="space-y-2 mb-4">
                          {lawyer.services.map((service, index) => (
                            <div key={index} className="flex justify-between items-center p-3 bg-secondary/40 rounded-xl border border-border/40">
                              <div>
                                <p className="font-medium">{service.name}</p>
                                <p className="text-sm text-muted-foreground">{service.duration}</p>
                              </div>
                              <p className="font-bold text-foreground">{service.price}</p>
                            </div>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" className="flex-1">
                            Profil İncele
                          </Button>
                          <Button className="flex-1">
                            <Calendar className="w-4 h-4 mr-2" />
                            Randevu Al
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    </MeshGradientBackground>
  );
};

export default SearchResults;
