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

  const handleDiscoverLawyers = () => {
    const searchParams = new URLSearchParams();
    if (selectedCity) searchParams.set('city', selectedCity);
    if (selectedSpecialization) searchParams.set('specialization', selectedSpecialization);
    navigate(`/avukat-ara?${searchParams.toString()}`);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-2 sm:px-0">
      <div className="rounded-2xl border border-border/60 bg-card/80 backdrop-blur-sm p-4 sm:p-5 md:p-6 shadow-xl shadow-background/50">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          {/* City */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
              <MapPin className="w-3.5 h-3.5" />
              Şehir
            </label>
            <Select value={selectedCity} onValueChange={setSelectedCity}>
              <SelectTrigger className="w-full bg-secondary/50 border-border/50 text-foreground h-11 text-sm rounded-xl">
                <SelectValue placeholder="Şehir seçiniz" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border text-foreground max-h-[280px] sm:max-h-[350px] overflow-hidden z-50">
                <div className="max-h-[250px] sm:max-h-[320px] overflow-y-auto scrollbar-thin">
                  {CITIES.map((city) => (
                    <SelectItem key={city} value={city.toLowerCase()} className="hover:bg-secondary focus:bg-secondary text-sm">
                      {city}
                    </SelectItem>
                  ))}
                </div>
              </SelectContent>
            </Select>
          </div>

          {/* Specialization */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
              <Briefcase className="w-3.5 h-3.5" />
              Uzmanlık Alanı
            </label>
            <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
              <SelectTrigger className="w-full bg-secondary/50 border-border/50 text-foreground h-11 text-sm rounded-xl">
                <SelectValue placeholder="Uzmanlık alanı seçiniz" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border text-foreground max-h-[280px] sm:max-h-[350px] overflow-hidden z-50">
                <div className="max-h-[250px] sm:max-h-[320px] overflow-y-auto scrollbar-thin">
                  {SPECIALIZATIONS.map((spec) => (
                    <SelectItem key={spec} value={spec.toLowerCase()} className="hover:bg-secondary focus:bg-secondary text-sm">
                      {spec}
                    </SelectItem>
                  ))}
                </div>
              </SelectContent>
            </Select>
          </div>

          {/* Button */}
          <div className="space-y-2">
            <div className="hidden md:block h-[18px]"></div>
            <Button 
              onClick={handleDiscoverLawyers}
              className="w-full h-11 bg-primary text-primary-foreground hover:bg-primary/90 font-medium text-sm rounded-xl"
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