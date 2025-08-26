import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Search, Star, MapPin, User, Calendar, Phone, MessageSquare } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { AppointmentBooking } from '@/components/AppointmentBooking';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';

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

  const cities = [
    'İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana', 'Konya', 'Gaziantep'
  ];

  const specializations = [
    'Aile Hukuku', 'Ceza Hukuku', 'İş Hukuku', 'Miras Hukuku', 
    'Gayrimenkul Hukuku', 'Ticaret Hukuku', 'Kişisel Verilerin Korunması'
  ];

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

      // Mock data if no lawyers in database
      const mockLawyers: Lawyer[] = [
        {
          id: 'mock-1',
          name: 'Av. Mehmet Demir',
          specialization: 'Ceza Hukuku',
          experience: 8,
          location: 'İstanbul',
          bar_association: 'İstanbul Barosu',
          university: 'İstanbul Üniversitesi',
          completed_cases: 156,
          price: 1500,
          consultation_type: 'Görüşme',
          status: 'available',
          bio: 'Ceza hukuku alanında 8 yıllık deneyime sahip, başarılı dava geçmişi olan avukat.'
        },
        {
          id: 'mock-2',
          name: 'Av. Ayşe Kaya',
          specialization: 'Aile Hukuku',
          experience: 12,
          location: 'Ankara',
          bar_association: 'Ankara Barosu',
          university: 'Ankara Üniversitesi',
          completed_cases: 234,
          price: 2000,
          consultation_type: 'Görüşme',
          status: 'available',
          bio: 'Aile hukuku ve boşanma davalarında uzman, müvekkillerine kapsamlı hukuki destek sağlar.'
        },
        {
          id: 'mock-3',
          name: 'Av. Fatma Öztürk',
          specialization: 'İş Hukuku',
          experience: 6,
          location: 'İzmir',
          bar_association: 'İzmir Barosu',
          university: 'Ege Üniversitesi',
          completed_cases: 89,
          price: 1200,
          consultation_type: 'Görüşme',
          status: 'available',
          bio: 'İş hukuku ve sosyal güvenlik konularında deneyimli, çalışan hakları savunucusu.'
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

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Avukatlar yükleniyor...</div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Avukat Ara & Randevu Al
          </h1>
          <p className="text-muted-foreground">
            İhtiyacınıza uygun avukatı bulun ve hemen randevu alın
          </p>
        </div>

        {/* Search Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Avukat Arama Filtreleri
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Arama</label>
                <Input
                  placeholder="Avukat adı veya uzmanlık..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Uzmanlık Alanı</label>
                <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
                  <SelectTrigger>
                    <SelectValue placeholder="Uzmanlık seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm Uzmanlıklar</SelectItem>
                    {specializations.map(spec => (
                      <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Şehir</label>
                <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                  <SelectTrigger>
                    <SelectValue placeholder="Şehir seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm Şehirler</SelectItem>
                    {cities.map(city => (
                      <SelectItem key={city} value={city}>{city}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button 
                  onClick={filterLawyers}
                  className="w-full"
                >
                  <Search className="h-4 w-4 mr-2" />
                  Ara
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lawyers List */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">
              Bulunan Avukatlar ({filteredLawyers.length})
            </h2>
          </div>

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
            <div className="grid gap-6">
              {filteredLawyers.map((lawyer) => (
                <Card key={lawyer.id} className="overflow-hidden">
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row gap-6">
                      {/* Lawyer Info */}
                      <div className="flex-1 space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-4">
                            <div className="h-16 w-16 bg-primary/20 rounded-full flex items-center justify-center">
                              <User className="h-8 w-8 text-primary" />
                            </div>
                            <div>
                              <h3 className="text-xl font-semibold">{lawyer.name}</h3>
                              <p className="text-muted-foreground">{lawyer.bar_association}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline">{lawyer.specialization}</Badge>
                                <Badge variant={lawyer.status === 'available' ? 'default' : 'secondary'}>
                                  {lawyer.status === 'available' ? 'Müsait' : 'Meşgul'}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-primary">{lawyer.price} TL</p>
                            <p className="text-sm text-muted-foreground">{lawyer.consultation_type}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Star className="h-4 w-4 text-muted-foreground" />
                            <span>{lawyer.experience} yıl deneyim</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span>{lawyer.location}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span>{lawyer.completed_cases} tamamlanan dava</span>
                          </div>
                        </div>

                        {lawyer.bio && (
                          <p className="text-muted-foreground">{lawyer.bio}</p>
                        )}

                        <div className="flex items-center gap-3">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button className="flex-1 max-w-xs">
                                <Calendar className="h-4 w-4 mr-2" />
                                Randevu Al
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle>
                                  {lawyer.name} ile Randevu Al
                                </DialogTitle>
                              </DialogHeader>
                              <AppointmentBooking lawyer={lawyer} />
                            </DialogContent>
                          </Dialog>
                          
                          <Button variant="outline">
                            <MessageSquare className="h-4 w-4 mr-2" />
                            Mesaj Gönder
                          </Button>
                          
                          <Button variant="outline" size="icon">
                            <Phone className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default LawyerSearch;