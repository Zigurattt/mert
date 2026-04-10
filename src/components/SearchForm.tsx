import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Briefcase, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { CITIES, SPECIALIZATIONS } from "@/constants/specializations";

const SearchForm = () => {
  const navigate = useNavigate();
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState("");

  const cities = CITIES;
  const specializations = SPECIALIZATIONS;

  const handleDiscoverLawyers = () => {
    const searchParams = new URLSearchParams();
    if (selectedCity) searchParams.set('city', selectedCity);
    if (selectedSpecialization) searchParams.set('specialization', selectedSpecialization);
    
    navigate(`/avukat-ara?${searchParams.toString()}`);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-2 sm:px-0">
      <div className="rounded-xl border border-border bg-card p-3 sm:p-4 md:p-6 shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 items-end">
          {/* City Selection */}
          <div className="space-y-1.5 sm:space-y-2">
            <div className="flex items-center space-x-2 text-xs sm:text-sm font-medium text-muted-foreground">
              <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Şehir</span>
            </div>
            <Select value={selectedCity} onValueChange={setSelectedCity}>
              <SelectTrigger className="w-full bg-secondary border-border text-foreground h-10 sm:h-12 text-sm">
                <SelectValue placeholder="Şehir seçiniz" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border text-foreground max-h-[280px] sm:max-h-[350px] overflow-hidden z-50">
                <div className="max-h-[250px] sm:max-h-[320px] overflow-y-auto scrollbar-thin">
                  {cities.map((city) => (
                    <SelectItem key={city} value={city.toLowerCase()} className="hover:bg-secondary focus:bg-secondary text-sm">
                      {city}
                    </SelectItem>
                  ))}
                </div>
              </SelectContent>
            </Select>
          </div>

          {/* Specialization Selection */}
          <div className="space-y-1.5 sm:space-y-2">
            <div className="flex items-center space-x-2 text-xs sm:text-sm font-medium text-muted-foreground">
              <Briefcase className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Uzmanlık Alanı</span>
            </div>
            <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
              <SelectTrigger className="w-full bg-secondary border-border text-foreground h-10 sm:h-12 text-sm">
                <SelectValue placeholder="Uzmanlık alanı seçiniz" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border text-foreground max-h-[280px] sm:max-h-[350px] overflow-hidden z-50">
                <div className="max-h-[250px] sm:max-h-[320px] overflow-y-auto scrollbar-thin">
                  {specializations.map((spec) => (
                    <SelectItem key={spec} value={spec.toLowerCase()} className="hover:bg-secondary focus:bg-secondary text-sm">
                      {spec}
                    </SelectItem>
                  ))}
                </div>
              </SelectContent>
            </Select>
          </div>

          {/* Discover Button */}
          <div className="space-y-1.5 sm:space-y-2">
            <div className="hidden md:block h-6"></div>
            <Button 
              onClick={handleDiscoverLawyers}
              className="w-full h-10 sm:h-12 bg-foreground text-background hover:bg-foreground/90 font-medium text-sm sm:text-base"
            >
              <Search className="w-4 h-4 mr-2" />
              Avukat Ara
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchForm;
