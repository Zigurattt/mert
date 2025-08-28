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
import LegalShaderBackground from "@/components/ui/legal-shader-background";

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
    <LegalShaderBackground className="min-h-screen">
      <div className="min-h-screen bg-transparent flex flex-col">
        <Header />
        <div className="container mx-auto px-4 py-8 flex-1">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Arama Sonuçları
          </h1>
          <p className="text-muted-foreground">
            İstanbul'da Ceza Hukuku alanında {mockLawyers.length} avukat bulundu
          </p>
        </div>

        {/* Filters and Sort */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 mr-2" />
              Filtreler
            </Button>
            <Badge variant="secondary" className="text-sm">
              Müsait Olanlar
            </Badge>
            <Badge variant="secondary" className="text-sm">
              Doğrulanmış
            </Badge>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">Sırala:</span>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="relevance">İlgili</SelectItem>
                <SelectItem value="rating">Puan</SelectItem>
                <SelectItem value="experience">Deneyim</SelectItem>
                <SelectItem value="availability">Müsaitlik</SelectItem>
                <SelectItem value="price">Fiyat</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Lawyer Cards */}
        <div className="space-y-6">
          {mockLawyers.map((lawyer) => (
            <Card key={lawyer.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Lawyer Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <Avatar className="w-16 h-16">
                          <AvatarImage src={`/api/placeholder/64/64`} />
                          <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                            {lawyer.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <h3 className="text-xl font-semibold">{lawyer.name}</h3>
                            {lawyer.isVerified && (
                              <CheckCircle className="w-5 h-5 text-green-500" />
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mb-1">{lawyer.baroNo}</p>
                          
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                            <div className="flex items-center space-x-1">
                              <MapPin className="w-4 h-4" />
                              <span>{lawyer.city}, {lawyer.district}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Briefcase className="w-4 h-4" />
                              <span>{lawyer.experience} yıl deneyim</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Rating */}
                      <div className="text-right">
                        <div className="flex items-center space-x-1 mb-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="font-medium">{lawyer.rating}</span>
                          <span className="text-sm text-muted-foreground">
                            ({lawyer.reviewCount} değerlendirme)
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{lawyer.responseTime}</p>
                      </div>
                    </div>

                    {/* Specializations */}
                    <div className="mb-4">
                      <div className="flex flex-wrap gap-2">
                        {lawyer.specializations.map((spec, index) => (
                          <Badge key={index} variant="outline" className="text-sm">
                            {spec}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Services */}
                    <div className="mb-4">
                      <h4 className="font-medium mb-2">Sunduğu Hizmetler:</h4>
                      <div className="space-y-2">
                        {lawyer.services.map((service, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                            <div>
                              <p className="font-medium text-sm">{service.name}</p>
                              <p className="text-xs text-muted-foreground">Süre: {service.duration}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-primary">{service.price}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Availability & Action */}
                  <div className="lg:w-64 space-y-4">
                    <Card className="bg-secondary/50">
                      <CardContent className="p-4 text-center">
                        <div className="flex items-center justify-center space-x-2 mb-2">
                          <Clock className="w-4 h-4 text-primary" />
                          <span className="font-medium">Müsaitlik</span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {lawyer.nextAvailable}
                        </p>
                        {lawyer.availableToday && (
                          <Badge className="bg-green-500 text-white text-xs">
                            Bugün müsait
                          </Badge>
                        )}
                      </CardContent>
                    </Card>

                    <div className="space-y-2">
                      <Button className="w-full bg-primary hover:bg-primary/90">
                        <Calendar className="w-4 h-4 mr-2" />
                        Randevu Al
                      </Button>
                      <Button variant="outline" className="w-full">
                        Profili Görüntüle
                      </Button>
                    </div>

                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">
                        AAÜT uyumlu minimum ücret
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Load More */}
        <div className="text-center mt-8">
          <Button variant="outline" size="lg">
            Daha Fazla Avukat Göster
          </Button>
        </div>
        </div>
        <Footer />
      </div>
    </LegalShaderBackground>
  );
};

export default SearchResults;