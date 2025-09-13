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
              <SelectTrigger className="w-full bg-background/95 backdrop-blur-sm border-border text-foreground placeholder:text-muted-foreground h-12 rounded-xl">
                <SelectValue placeholder="Şehir seçiniz" />
              </SelectTrigger>
              <SelectContent className="bg-background/98 backdrop-blur-lg border-border text-foreground max-h-[350px] overflow-hidden z-50 rounded-xl shadow-lg">
                <div className="max-h-[320px] overflow-y-auto p-1">
                  {cities.map((city) => (
                    <SelectItem 
                      key={city} 
                      value={city.toLowerCase()} 
                      className="hover:bg-muted focus:bg-muted rounded-lg px-3 py-2 mx-1 cursor-pointer transition-colors data-[highlighted]:bg-muted"
                    >
                      {city}
                    </SelectItem>
                  ))}
                </div>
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
              <SelectTrigger className="w-full bg-background/95 backdrop-blur-sm border-border text-foreground placeholder:text-muted-foreground h-12 rounded-xl">
                <SelectValue placeholder="Uzmanlık alanı seçiniz" />
              </SelectTrigger>
              <SelectContent className="bg-background/98 backdrop-blur-lg border-border text-foreground max-h-[350px] overflow-hidden z-50 rounded-xl shadow-lg">
                <div className="max-h-[320px] overflow-y-auto p-1">
                  {specializations.map((spec) => (
                    <SelectItem 
                      key={spec} 
                      value={spec.toLowerCase()} 
                      className="hover:bg-muted focus:bg-muted rounded-lg px-3 py-2 mx-1 cursor-pointer transition-colors data-[highlighted]:bg-muted"
                    >
                      {spec}
                    </SelectItem>
                  ))}
                </div>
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