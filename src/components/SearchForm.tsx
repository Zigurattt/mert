import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LegalCard } from "@/components/ui/legal-card";
import { GradientButton } from "@/components/ui/gradient-button";
import SearchComponent from "@/components/ui/animated-glowing-search-bar";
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
    <div className="w-full max-w-6xl mx-auto space-y-8">
      {/* Animated Glowing Search Bar */}
      <div className="flex justify-center">
        <SearchComponent />
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
        <GradientButton className="px-8 py-3">
          Ücretsiz Danışma
        </GradientButton>
        <GradientButton variant="variant" className="px-8 py-3">
          Avukat Ara
        </GradientButton>
      </div>

      {/* Filters - Enhanced Design */}
      <LegalCard variant="legal" className="p-6 bg-white/5 backdrop-blur-md border-legal-gold/20 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* City Selection */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-sm font-medium text-white/90">
              <MapPin className="w-4 h-4 text-legal-gold" />
              <span>Şehir Seçin</span>
            </div>
            <Select>
              <SelectTrigger className="w-full bg-white/10 backdrop-blur-sm border-legal-gold/30 text-white placeholder:text-white/60 h-12">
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
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-sm font-medium text-white/90">
              <Briefcase className="w-4 h-4 text-trust-blue" />
              <span>Uzmanlık Alanı Seçin</span>
            </div>
            <Select>
              <SelectTrigger className="w-full bg-white/10 backdrop-blur-sm border-legal-gold/30 text-white placeholder:text-white/60 h-12">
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
        </div>
      </LegalCard>
    </div>
  );
};

export default SearchForm;