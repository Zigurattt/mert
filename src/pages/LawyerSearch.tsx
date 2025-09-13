import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import AnimatedList from '@/components/ui/animated-list';
import { 
  Search, 
  Star, 
  MapPin, 
  User, 
  Calendar, 
  Phone, 
  MessageSquare, 
  Filter,
  GraduationCap,
  Scale,
  FileText,
  Clock,
  DollarSign,
  Wifi,
  FileImage
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SafeLegalBackground from '@/components/ui/safe-legal-background';
import SearchForm from '@/components/SearchForm';
import { LawyerSchedulingCard } from '@/components/ui/lawyer-scheduling-card';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { CITIES, SPECIALIZATIONS } from '@/constants/specializations';

interface Lawyer {
  id: string;
  name: string;
  specialization: string;
  experience: number;
  location: string;
  bar_association: string;
  university: string;
  completed_cases: number;
  price: number;
  consultation_type: string;
  profile_image?: string;
  bio?: string;
  status: string;
}

const LawyerSearch: React.FC = () => {
  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [filteredLawyers, setFilteredLawyers] = useState<Lawyer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [showAllFilters, setShowAllFilters] = useState(false);
  const [showLoginWarning, setShowLoginWarning] = useState(false);
  const [selectedLawyer, setSelectedLawyer] = useState<Lawyer | null>(null);
  const [showScheduling, setShowScheduling] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const cities = CITIES;
  const specializations = SPECIALIZATIONS;

  useEffect(() => {
    fetchLawyers();
  }, []);

  useEffect(() => {
    filterLawyers();
  }, [searchTerm, selectedSpecialization, selectedLocation, lawyers]);

  const fetchLawyers = async () => {
    try {
      const { data, error } = await supabase
        .from('lawyers')
        .select('*')
        .eq('status', 'available');

      if (error) throw error;

      // Enhanced mock data matching the design
      const mockLawyers: Lawyer[] = [
        {
          id: 'mock-1',
          name: 'Av. Ayşe Yılmaz',
          specialization: 'Aile Hukuku',
          experience: 12,
          location: 'İstanbul',
          bar_association: 'İstanbul Barosu',
          university: 'İstanbul Üniversitesi Hukuk Fakültesi',
          completed_cases: 152,
          price: 2000,
          consultation_type: 'Online Görüşme',
          status: 'available',
          profile_image: '',
          bio: 'Aile hukuku alanında 12 yıllık deneyime sahip, başarılı dava geçmişi olan avukat.'
        },
        {
          id: 'mock-2',
          name: 'Av. Mehmet Kaya',
          specialization: 'Ceza Hukuku',
          experience: 8,
          location: 'Ankara',
          bar_association: 'Ankara Barosu',
          university: 'Ankara Üniversitesi Hukuk Fakültesi',
          completed_cases: 89,
          price: 1200,
          consultation_type: 'Yalnızca Ofiste',
          status: 'busy',
          profile_image: '',
          bio: 'Ceza hukuku ve bilişim suçları alanında uzman, 8 yıllık tecrübe.'
        },
        {
          id: 'mock-3',
          name: 'Av. Fatma Demir',
          specialization: 'Ticaret Hukuku',
          experience: 15,
          location: 'İzmir',
          bar_association: 'İzmir Barosu',
          university: 'Dokuz Eylül Üniversitesi Hukuk Fakültesi',
          completed_cases: 210,
          price: 3000,
          consultation_type: 'Online Görüşme',
          status: 'available',
          profile_image: '',
          bio: 'Şirketler hukuku ve ticaret hukuku alanında 15 yıllık deneyim.'
        }
      ];

      setLawyers(data && data.length > 0 ? data : mockLawyers);
    } catch (error) {
      console.error('Error fetching lawyers:', error);
      toast({
        title: "Hata",
        description: "Avukatlar yüklenirken bir hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterLawyers = () => {
    let filtered = lawyers;

    if (searchTerm) {
      filtered = filtered.filter(lawyer =>
        lawyer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lawyer.specialization.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedSpecialization !== 'all') {
      filtered = filtered.filter(lawyer => lawyer.specialization === selectedSpecialization);
    }

    if (selectedLocation !== 'all') {
      filtered = filtered.filter(lawyer => lawyer.location === selectedLocation);
    }

    setFilteredLawyers(filtered);
  };

  const handleAppointmentClick = (lawyer: Lawyer) => {
    if (!user) {
      setShowLoginWarning(true);
      setTimeout(() => setShowLoginWarning(false), 5000);
      // Redirect to auth page
      window.location.href = '/auth';
      return;
    }
    
    setSelectedLawyer(lawyer);
    setShowScheduling(true);
  };

  if (loading) {
  return (
    <SafeLegalBackground className="min-h-screen">
      <div className="min-h-screen bg-transparent flex flex-col">
        <Header />
        <div className="container mx-auto px-4 py-8 flex-1">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-foreground mb-4">
                Avukat Ara
              </h1>
              <p className="text-lg text-muted-foreground">
                İhtiyacınıza uygun avukatı bulun ve randevu alın
              </p>
            </div>
            <SearchForm />
          </div>
        </div>
        <Footer />
      </div>
    </SafeLegalBackground>
  );
  }

  return (
    <SafeLegalBackground className="min-h-screen">
      <div className="min-h-screen bg-transparent flex flex-col">
        <Header />
        <div className="container mx-auto px-4 py-8 flex-1">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Avukat Arama Sonuçları
          </h1>
          <p className="text-muted-foreground text-lg">
            Kriterlerinize uygun hukuk profesyonellerini keşfedin.
          </p>
        </div>

        {/* Search Filters */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-end">
            {/* Specialization Filter */}
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium mb-2 block">Uzmanlık Alanı</label>
              <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
                <SelectTrigger className="bg-background/95 backdrop-blur-sm border-border text-foreground h-11 rounded-xl">
                  <SelectValue placeholder="Tümü" />
                </SelectTrigger>
                <SelectContent className="bg-background/98 backdrop-blur-lg border-border text-foreground max-h-[350px] overflow-hidden z-50 rounded-xl shadow-lg">
                  <div className="max-h-[320px] overflow-y-auto p-1">
                    <SelectItem value="all" className="hover:bg-muted focus:bg-muted rounded-lg px-3 py-2 mx-1 cursor-pointer transition-colors data-[highlighted]:bg-muted">Tümü</SelectItem>
                    {specializations.map(spec => (
                      <SelectItem key={spec} value={spec} className="hover:bg-muted focus:bg-muted rounded-lg px-3 py-2 mx-1 cursor-pointer transition-colors data-[highlighted]:bg-muted">{spec}</SelectItem>
                    ))}
                  </div>
                </SelectContent>
              </Select>
            </div>

            {/* City Filter */}
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium mb-2 block">Şehir</label>
              <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                <SelectTrigger className="bg-background/95 backdrop-blur-sm border-border text-foreground h-11 rounded-xl">
                  <SelectValue placeholder="Tümü" />
                </SelectTrigger>
                <SelectContent className="bg-background/98 backdrop-blur-lg border-border text-foreground max-h-[350px] overflow-hidden z-50 rounded-xl shadow-lg">
                  <div className="max-h-[320px] overflow-y-auto p-1">
                    <SelectItem value="all" className="hover:bg-muted focus:bg-muted rounded-lg px-3 py-2 mx-1 cursor-pointer transition-colors data-[highlighted]:bg-muted">Tümü</SelectItem>
                    {cities.map(city => (
                      <SelectItem key={city} value={city} className="hover:bg-muted focus:bg-muted rounded-lg px-3 py-2 mx-1 cursor-pointer transition-colors data-[highlighted]:bg-muted">{city}</SelectItem>
                    ))}
                  </div>
                </SelectContent>
              </Select>
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => setShowAllFilters(!showAllFilters)}
                className="flex items-center gap-2"
              >
                <Filter className="h-4 w-4" />
                Tüm Filtreler
              </Button>
              <Button 
                onClick={filterLawyers}
                className="bg-yellow-500 hover:bg-yellow-600 text-white px-8"
              >
                <Filter className="h-4 w-4 mr-2" />
                Filtrele
              </Button>
            </div>
          </div>
        </div>

        {/* Lawyers Grid */}
        <div className="w-full">
          {filteredLawyers.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <User className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">Arama kriterlerinize uygun avukat bulunamadı.</p>
                <Button 
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedSpecialization('all');
                    setSelectedLocation('all');
                  }}
                  variant="outline"
                  className="mt-4"
                >
                  Filtreleri Temizle
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatedList 
                customItems={filteredLawyers.map((lawyer, index) => (
                  <Card key={lawyer.id} className="overflow-hidden hover:shadow-lg transition-shadow w-full">
                    <CardContent className="p-6 space-y-4">
                      {/* Lawyer Header */}
                      <div className="flex items-start gap-4">
                        <Avatar className="w-16 h-16">
                          <AvatarImage src={lawyer.profile_image} />
                          <AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">
                            {lawyer.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg">{lawyer.name}</h3>
                          <div className="flex items-center gap-2 mb-2">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">{lawyer.experience} Yıl Deneyim</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">{lawyer.location}</span>
                          </div>
                          <Badge 
                            className={`mt-2 ${
                              lawyer.status === 'available' 
                                ? 'bg-green-100 text-green-800 border-green-200' 
                                : 'bg-yellow-100 text-yellow-800 border-yellow-200'
                            }`}
                            variant="outline"
                          >
                            {lawyer.status === 'available' ? 'Müsait' : 'Yoğun'}
                          </Badge>
                        </div>
                      </div>

                      {/* Credentials */}
                      <div className="space-y-3">
                        <div className="flex items-start gap-2">
                          <Scale className="h-4 w-4 text-muted-foreground mt-0.5" />
                          <div>
                            <p className="text-sm font-medium">Kayıtlı Olduğu Baro</p>
                            <p className="text-sm text-muted-foreground">{lawyer.bar_association}</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <GraduationCap className="h-4 w-4 text-muted-foreground mt-0.5" />
                          <div>
                            <p className="text-sm font-medium">Mezun Olduğu Üniversite</p>
                            <p className="text-sm text-muted-foreground">{lawyer.university}</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
                          <div>
                            <p className="text-sm font-medium">Tamamlanan Dava Sayısı</p>
                            <p className="text-sm text-muted-foreground">{lawyer.completed_cases}</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <Star className="h-4 w-4 text-muted-foreground mt-0.5" />
                          <div>
                            <p className="text-sm font-medium">Uzmanlık Alanları</p>
                            <div className="flex flex-wrap gap-1 mt-1">
                              <Badge variant="secondary" className="text-xs">
                                {lawyer.specialization}
                              </Badge>
                              {lawyer.specialization === 'Aile Hukuku' && (
                                <Badge variant="secondary" className="text-xs">Miras Hukuku</Badge>
                              )}
                              {lawyer.specialization === 'Ceza Hukuku' && (
                                <Badge variant="secondary" className="text-xs">Bilişim Hukuku</Badge>
                              )}
                              {lawyer.specialization === 'Ticaret Hukuku' && (
                                <Badge variant="secondary" className="text-xs">Şirketler Hukuku</Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Pricing & Services */}
                      <div className="border-t pt-4">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <p className="text-sm font-medium">Ücret & Çalışma Modeli</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-lg font-bold text-primary">Danışmanlık: {lawyer.price} TL</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                              {lawyer.consultation_type === 'Online Görüşme' ? (
                                <>
                                  <Wifi className="h-4 w-4" />
                                  Online Görüşme
                                </>
                              ) : (
                                <>
                                  <FileImage className="h-4 w-4" />
                                  Yalnızca Ofiste
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Action Button */}
                        <div className="flex justify-center">
                          <Button 
                            onClick={() => handleAppointmentClick(lawyer)}
                            className="bg-primary hover:bg-primary/90 w-full max-w-xs"
                            disabled={lawyer.status !== 'available'}
                          >
                            <Calendar className="h-4 w-4 mr-2" />
                            Randevu Al
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                className="w-full col-span-full"
                showGradients={false}
                enableArrowNavigation={false}
                displayScrollbar={false}
              />
            </div>
          )}
        </div>
        
        {/* Login Warning */}
        {showLoginWarning && (
          <div className="fixed bottom-4 right-4 bg-yellow-500 text-slate-900 p-4 rounded-lg shadow-lg z-50 max-w-sm">
            <p className="text-sm font-medium">
              Randevu alabilmek için müvekkil girişi yapmanız gerekiyor.
            </p>
          </div>
        )}

        {/* Scheduling Modal */}
        {showScheduling && selectedLawyer && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="w-full max-w-2xl">
              <LawyerSchedulingCard
                lawyer={selectedLawyer}
                onClose={() => {
                  setShowScheduling(false);
                  setSelectedLawyer(null);
                }}
              />
            </div>
          </div>
        )}
        </div>
        <Footer />
      </div>
    </SafeLegalBackground>
  );
};

export default LawyerSearch;