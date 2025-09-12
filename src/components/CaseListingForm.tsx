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

  const getMinPrice = (specialization: string) => {
    const minPrice = minPrices.find(mp => mp.specialization === specialization);
    return minPrice ? minPrice.min_price : 500;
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

    const minPrice = getMinPrice(formData.specialization);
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
          specialization: formData.specialization,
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
            <Select value={formData.specialization} onValueChange={(value) => setFormData({...formData, specialization: value})}>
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

          <div>
            <Label htmlFor="budget">Bütçe (TL)</Label>
            <Input
              id="budget"
              type="number"
              value={formData.budget}
              onChange={(e) => setFormData({...formData, budget: e.target.value})}
              placeholder={formData.specialization ? `Minimum ${getMinPrice(formData.specialization)} TL` : "Bütçenizi belirtin"}
              min={formData.specialization ? getMinPrice(formData.specialization) : 500}
              required
            />
            {formData.specialization && (
              <p className="text-sm text-muted-foreground mt-1">
                {formData.specialization} için minimum bütçe: {getMinPrice(formData.specialization)} TL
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