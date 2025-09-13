import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LegalCard } from "@/components/ui/legal-card";
import { GradientButton } from "@/components/ui/gradient-button";
import { FlowButton } from "@/components/ui/flow-button";
import SearchComponent from "@/components/ui/animated-glowing-search-bar";
import AnimatedList from "@/components/ui/animated-list";
import { MapPin, Briefcase, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

const SearchForm = () => {
  const navigate = useNavigate();
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState("");

  const cities = [
    "İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Adana", "Konya", 
    "Gaziantep", "Mersin", "Diyarbakır", "Kayseri", "Eskişehir"
  ];

  const specializations = [
    "Boşanma Avukatı", "Ceza Avukatı", "İcra Avukatı", "Bilişim Hukuku",
    "İş Hukuku", "Gayrimenkul Hukuku", "Miras Hukuku", "Ticaret Hukuku",
    "Trafik Kazası", "Sigorta Hukuku", "Tıbbi Malpraktis", "Vergi Hukuku"
  ];

  const handleDiscoverLawyers = () => {
    const searchParams = new URLSearchParams();
    if (selectedCity) searchParams.set('city', selectedCity);
    if (selectedSpecialization) searchParams.set('specialization', selectedSpecialization);
    
    navigate(`/avukat-ara?${searchParams.toString()}`);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8">

      {/* Filters - Enhanced Design */}
      <LegalCard variant="legal" className="p-6 bg-black/40 backdrop-blur-md border-legal-gold/20 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
          {/* City Selection */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-sm font-medium text-white/90">
              <MapPin className="w-4 h-4 text-legal-gold" />
              <span>Şehir Seçin</span>
            </div>
            <Select value={selectedCity} onValueChange={setSelectedCity}>
              <SelectTrigger className="w-full bg-black/30 backdrop-blur-sm border-legal-gold/30 text-white placeholder:text-white/60 h-12">
                <SelectValue placeholder="Şehir seçiniz" />
              </SelectTrigger>
               <SelectContent className="bg-legal-dark/95 backdrop-blur-md border-legal-gold/30 text-white max-h-[200px] overflow-hidden">
                <AnimatedList 
                  customItems={cities.map((city, index) => (
                    <SelectItem key={city} value={city.toLowerCase()}>
                      {city}
                    </SelectItem>
                  ))}
                  className="w-full"
                  showGradients={false}
                  enableArrowNavigation={false}
                  displayScrollbar={true}
                />
              </SelectContent>
            </Select>
          </div>

          {/* Specialization Selection */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-sm font-medium text-white/90">
              <Briefcase className="w-4 h-4 text-trust-blue" />
              <span>Uzmanlık Alanı Seçin</span>
            </div>
            <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
              <SelectTrigger className="w-full bg-black/30 backdrop-blur-sm border-legal-gold/30 text-white placeholder:text-white/60 h-12">
                <SelectValue placeholder="Uzmanlık alanı seçiniz" />
              </SelectTrigger>
               <SelectContent className="bg-legal-dark/95 backdrop-blur-md border-legal-gold/30 text-white max-h-[200px] overflow-hidden">
                <AnimatedList 
                  customItems={specializations.map((spec, index) => (
                    <SelectItem key={spec} value={spec.toLowerCase()}>
                      {spec}
                    </SelectItem>
                  ))}
                  className="w-full"
                  showGradients={false}
                  enableArrowNavigation={false}
                  displayScrollbar={true}
                />
              </SelectContent>
            </Select>
          </div>

          {/* Discover Button */}
          <div className="space-y-3">
            <div className="h-6"></div> {/* Spacer to align with other fields */}
            <FlowButton 
              text="Avukatını Keşfet"
              onClick={handleDiscoverLawyers}
              className="w-full h-12"
            />
          </div>
        </div>
      </LegalCard>
    </div>
  );
};

export default SearchForm;