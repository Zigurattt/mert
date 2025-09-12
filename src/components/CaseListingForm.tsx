import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { PlusCircle, AlertCircle } from "lucide-react";

interface SpecializationMinPrice {
  specialization: string;
  min_price: number;
}

const CaseListingForm = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [canCreateToday, setCanCreateToday] = useState(true);
  const [minPrices, setMinPrices] = useState<SpecializationMinPrice[]>([]);
  const [clientId, setClientId] = useState<string>("");
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    specialization: "",
    subSpecialization: "",
    budget: ""
  });

  const specializations = [
    "Ceza Hukuku",
    "Medeni Hukuk", 
    "Ticaret Hukuku",
    "İş Hukuku",
    "Aile Hukuku",
    "Miras Hukuku",
    "Gayrimenkul Hukuku",
    "İdare Hukuku",
    "Vergi Hukuku",
    "İcra İflas Hukuku",
    "Sigorta Hukuku",
    "Ulaştırma Hukuku",
    "Enerji Hukuku",
    "Çevre Hukuku",
    "Sağlık Hukuku",
    "Spor Hukuku",
    "Telif Hukuku",
    "Patent Hukuku",
    "Marka Hukuku",
    "Rekabet Hukuku"
  ];

  const subSpecializations = {
    "Ceza Hukuku": [
      { name: "Ağır Ceza Mahkemesi Davası", minFee: 15000 },
      { name: "Asliye Ceza Mahkemesi Davası", minFee: 8000 },
      { name: "Sulh Ceza Mahkemesi Davası", minFee: 5000 },
      { name: "Ceza Temyizi", minFee: 12000 },
      { name: "Kabahat Davası", minFee: 3000 },
      { name: "Savunma İddianamesi", minFee: 4000 },
      { name: "Beraat Davası", minFee: 10000 }
    ],
    "Medeni Hukuk": [
      { name: "Tazminat Davası", minFee: 8000 },
      { name: "Sözleşme İhlali", minFee: 6000 },
      { name: "Haksız Fiil", minFee: 7000 },
      { name: "Eşya Hukuku Davası", minFee: 5000 },
      { name: "Kişi Varlığı Hakları", minFee: 6000 },
      { name: "İyiniyetli Üçüncü Kişi", minFee: 4000 }
    ],
    "Aile Hukuku": [
      { name: "Boşanma Davası", minFee: 8000 },
      { name: "Velayet Davası", minFee: 6000 },
      { name: "Nafaka Davası", minFee: 5000 },
      { name: "Mal Rejimi Davası", minFee: 7000 },
      { name: "Evlilik İptali", minFee: 6000 },
      { name: "Nişan İptali", minFee: 3000 },
      { name: "Soybağı Tespiti", minFee: 5000 }
    ],
    "İş Hukuku": [
      { name: "İşçi Alacakları", minFee: 5000 },
      { name: "Kıdem Tazminatı", minFee: 4000 },
      { name: "İhbar Tazminatı", minFee: 3000 },
      { name: "Mobbing Davası", minFee: 8000 },
      { name: "İş Kazası Tazminatı", minFee: 10000 },
      { name: "Sendikal Haklar", minFee: 4000 },
      { name: "İşe İade Davası", minFee: 6000 }
    ],
    "Ticaret Hukuku": [
      { name: "Şirket Hukuku", minFee: 10000 },
      { name: "Konkordato", minFee: 15000 },
      { name: "Kira Hukuku", minFee: 5000 },
      { name: "Ticari Sözleşmeler", minFee: 6000 },
      { name: "Marka Hukuku", minFee: 8000 },
      { name: "Rekabetle İlgili", minFee: 12000 },
      { name: "Ticari Dava", minFee: 7000 }
    ],
    "Miras Hukuku": [
      { name: "Mirasın Reddi", minFee: 4000 },
      { name: "Mirastan Mal Kaçırma", minFee: 8000 },
      { name: "Vasiyet İptal Davası", minFee: 6000 },
      { name: "Tenkis Davası", minFee: 10000 },
      { name: "Miras Taksimi", minFee: 8000 },
      { name: "Saklı Pay Davası", minFee: 7000 }
    ],
    "Gayrimenkul Hukuku": [
      { name: "Tapu İptali", minFee: 8000 },
      { name: "Tescil Davası", minFee: 6000 },
      { name: "İzale-i Şuyu", minFee: 7000 },
      { name: "Kamulaştırma", minFee: 10000 },
      { name: "Kat Mülkiyeti", minFee: 5000 },
      { name: "Emlak Vergisi", minFee: 3000 }
    ],
    "İdare Hukuku": [
      { name: "İptal Davası", minFee: 8000 },
      { name: "Tam Yargı Davası", minFee: 10000 },
      { name: "İcra Edilemezlik", minFee: 5000 },
      { name: "Personel Davaları", minFee: 6000 },
      { name: "Vergi Davaları", minFee: 7000 },
      { name: "İmار Davaları", minFee: 8000 }
    ],
    "Vergi Hukuku": [
      { name: "Vergi Davası", minFee: 6000 },
      { name: "Ceza Kesme", minFee: 4000 },
      { name: "Tahakkuk İptali", minFee: 5000 },
      { name: "KDV Davası", minFee: 5000 },
      { name: "Gelir Vergisi", minFee: 4000 },
      { name: "Kurumlar Vergisi", minFee: 6000 }
    ],
    "İcra İflas Hukuku": [
      { name: "İcra Takibi", minFee: 3000 },
      { name: "İflas Davası", minFee: 8000 },
      { name: "Menfi Tespit", minFee: 4000 },
      { name: "İstirdat Davası", minFee: 5000 },
      { name: "Konkordato Davası", minFee: 10000 },
      { name: "Haciz İptali", minFee: 4000 }
    ]
  };

  useEffect(() => {
    if (user) {
      fetchClientData();
      fetchMinPrices();
      checkDailyLimit();
    }
  }, [user]);

  const fetchClientData = async () => {
    try {
      const { data: client, error } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (error) throw error;
      if (client) {
        setClientId(client.id);
      }
    } catch (error) {
      console.error('Error fetching client data:', error);
    }
  };

  const fetchMinPrices = async () => {
    try {
      const { data, error } = await supabase
        .from('specialization_min_prices')
        .select('specialization, min_price');

      if (error) throw error;
      setMinPrices(data || []);
    } catch (error) {
      console.error('Error fetching minimum prices:', error);
    }
  };

  const checkDailyLimit = async () => {
    try {
      const { data: client } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (client) {
        const { data, error } = await supabase.rpc('check_daily_listing_limit', {
          client_uuid: client.id
        });

        if (error) throw error;
        setCanCreateToday(data);
      }
    } catch (error) {
      console.error('Error checking daily limit:', error);
    }
  };

  const getMinPrice = (specialization: string, subSpecialization?: string) => {
    if (subSpecialization && subSpecializations[specialization]) {
      const subSpec = subSpecializations[specialization].find(sub => sub.name === subSpecialization);
      if (subSpec) return subSpec.minFee;
    }
    
    const minPrice = minPrices.find(mp => mp.specialization === specialization);
    return minPrice ? minPrice.min_price : 500;
  };

  const getAvailableSubSpecializations = () => {
    return formData.specialization ? (subSpecializations[formData.specialization] || []) : [];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!canCreateToday) {
      toast({
        title: "Günlük Limit",
        description: "Günde sadece bir dava ilanı oluşturabilirsiniz",
        variant: "destructive"
      });
      return;
    }

    if (!clientId) {
      toast({
        title: "Hata",
        description: "Müvekkil bilgisi bulunamadı",
        variant: "destructive"
      });
      return;
    }

    const minPrice = getMinPrice(formData.specialization, formData.subSpecialization);
    const budget = parseFloat(formData.budget);

    if (budget < minPrice) {
      toast({
        title: "Yetersiz Bütçe",
        description: `${formData.specialization} için minimum bütçe ${minPrice} TL olmalıdır`,
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from('case_listings')
        .insert({
          client_id: clientId,
          title: formData.title,
          description: formData.description,
          specialization: formData.subSpecialization || formData.specialization,
          budget: budget
        });

      if (error) throw error;

      toast({
        title: "Başarılı",
        description: "Dava ilanınız oluşturuldu"
      });

      // Reset form
      setFormData({
        title: "",
        description: "",
        specialization: "",
        subSpecialization: "",
        budget: ""
      });

      setCanCreateToday(false);
    } catch (error) {
      console.error('Error creating case listing:', error);
      toast({
        title: "Hata",
        description: "Dava ilanı oluşturulamadı",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (!canCreateToday) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-orange-500" />
            Günlük Limit Doldu
          </CardTitle>
          <CardDescription>
            Günde sadece bir dava ilanı oluşturabilirsiniz. Yarın tekrar deneyebilirsiniz.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PlusCircle className="w-5 h-5" />
          Yeni Dava İlanı Oluştur
        </CardTitle>
        <CardDescription>
          Davanız için avukat arayın. Günde sadece bir ilan oluşturabilirsiniz.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Dava Başlığı</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              placeholder="Dava başlığını kısaca belirtin"
              required
            />
          </div>

          <div>
            <Label htmlFor="specialization">Uzmanlık Alanı</Label>
            <Select 
              value={formData.specialization} 
              onValueChange={(value) => setFormData({
                ...formData, 
                specialization: value,
                subSpecialization: "" // Reset sub-specialization when main specialization changes
              })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Uzmanlık alanı seçin" />
              </SelectTrigger>
              <SelectContent>
                {specializations.map((spec) => (
                  <SelectItem key={spec} value={spec}>
                    {spec} (Min: {getMinPrice(spec)} TL)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {formData.specialization && getAvailableSubSpecializations().length > 0 && (
            <div>
              <Label htmlFor="subSpecialization">Alt Uzmanlık Alanı</Label>
              <Select 
                value={formData.subSpecialization} 
                onValueChange={(value) => setFormData({...formData, subSpecialization: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Alt uzmanlık alanı seçin" />
                </SelectTrigger>
                <SelectContent>
                  {getAvailableSubSpecializations().map((subSpec) => (
                    <SelectItem key={subSpec.name} value={subSpec.name}>
                      {subSpec.name} (Min: {subSpec.minFee.toLocaleString('tr-TR')} TL)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                *Türkiye Barolar Birliği 2024-2025 Asgari Ücret Tarifesi
              </p>
            </div>
          )}

          <div>
            <Label htmlFor="budget">Bütçe (TL)</Label>
            <Input
              id="budget"
              type="number"
              value={formData.budget}
              onChange={(e) => setFormData({...formData, budget: e.target.value})}
              placeholder={formData.subSpecialization 
                ? `Minimum ${getMinPrice(formData.specialization, formData.subSpecialization).toLocaleString('tr-TR')} TL` 
                : formData.specialization 
                  ? `Minimum ${getMinPrice(formData.specialization).toLocaleString('tr-TR')} TL` 
                  : "Bütçenizi belirtin"
              }
              min={formData.subSpecialization 
                ? getMinPrice(formData.specialization, formData.subSpecialization) 
                : formData.specialization 
                  ? getMinPrice(formData.specialization) 
                  : 500
              }
              required
            />
            {(formData.specialization || formData.subSpecialization) && (
              <p className="text-sm text-muted-foreground mt-1">
                {formData.subSpecialization 
                  ? `${formData.subSpecialization} için minimum bütçe: ${getMinPrice(formData.specialization, formData.subSpecialization).toLocaleString('tr-TR')} TL`
                  : `${formData.specialization} için minimum bütçe: ${getMinPrice(formData.specialization).toLocaleString('tr-TR')} TL`
                }
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="description">Dava Açıklaması</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder="Davanızın detaylarını açıklayın..."
              className="min-h-[120px]"
              required
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "İlan Oluşturuluyor..." : "Dava İlanı Oluştur"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default CaseListingForm;