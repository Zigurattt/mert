import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LegalCard } from "@/components/ui/legal-card";
import { MapPin, Briefcase, Search } from "lucide-react";

const SearchForm = () => {
  const cities = [
    "İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Adana", "Konya", 
    "Gaziantep", "Mersin", "Diyarbakır", "Kayseri", "Eskişehir"
  ];

  const specializations = [
    "Boşanma Avukatı", "Ceza Avukatı", "İcra Avukatı", "Bilişim Hukuku",
    "İş Hukuku", "Gayrimenkul Hukuku", "Miras Hukuku", "Ticaret Hukuku",
    "Trafik Kazası", "Sigorta Hukuku", "Tıbbi Malpraktis", "Vergi Hukuku"
  ];

  return (
    <div className="w-full max-w-4xl mx-auto">
      <LegalCard variant="legal" className="p-6 bg-white/10 backdrop-blur-md border-legal-gold/30 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* City Selection */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-sm font-medium text-white/90">
              <MapPin className="w-4 h-4 text-legal-gold" />
              <span>Şehir Seçin</span>
            </div>
            <Select>
              <SelectTrigger className="w-full bg-white/20 backdrop-blur-sm border-legal-gold/30 text-white placeholder:text-white/60">
                <SelectValue placeholder="Şehir seçiniz" />
              </SelectTrigger>
              <SelectContent className="bg-legal-dark/95 backdrop-blur-md border-legal-gold/30 text-white">
                {cities.map((city) => (
                  <SelectItem key={city} value={city.toLowerCase()}>
                    {city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Specialization Selection */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-sm font-medium text-white/90">
              <Briefcase className="w-4 h-4 text-trust-blue" />
              <span>Uzmanlık Alanı Seçin</span>
            </div>
            <Select>
              <SelectTrigger className="w-full bg-white/20 backdrop-blur-sm border-legal-gold/30 text-white placeholder:text-white/60">
                <SelectValue placeholder="Uzmanlık alanı seçiniz" />
              </SelectTrigger>
              <SelectContent className="bg-legal-dark/95 backdrop-blur-md border-legal-gold/30 text-white">
                {specializations.map((spec) => (
                  <SelectItem key={spec} value={spec.toLowerCase()}>
                    {spec}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Search Button */}
          <div className="space-y-2">
            <div className="text-sm font-medium text-transparent">
              &nbsp;
            </div>
            <Button 
              variant="legal"
              className="w-full h-10"
              size="default"
            >
              <Search className="w-4 h-4 mr-2" />
              Avukat Ara
            </Button>
          </div>
        </div>
      </LegalCard>
    </div>
  );
};

export default SearchForm;