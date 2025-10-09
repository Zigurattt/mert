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
import { SPECIALIZATIONS } from "@/constants/specializations";
import { caseListingSchema } from "@/lib/validations/case-listing";
import type { ZodError } from "zod";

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

  const specializations = SPECIALIZATIONS;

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
    ],
    "Sigorta Hukuku": [
      { name: "Trafik Sigortası Davası", minFee: 5000 },
      { name: "Kasko Sigortası Davası", minFee: 6000 },
      { name: "Sağlık Sigortası Davası", minFee: 4000 },
      { name: "Hayat Sigortası Davası", minFee: 7000 },
      { name: "İş Kazası Sigortası", minFee: 8000 },
      { name: "Sigorta Tazminat Davası", minFee: 6000 }
    ],
    "Ulaştırma Hukuku": [
      { name: "Trafik Kazası Davası", minFee: 6000 },
      { name: "Kargo Hasarı Davası", minFee: 4000 },
      { name: "Denizcilik Hukuku", minFee: 8000 },
      { name: "Havacılık Hukuku", minFee: 10000 },
      { name: "Demiryolu Hukuku", minFee: 7000 },
      { name: "Lojistik Sözleşmeleri", minFee: 5000 }
    ],
    "Enerji Hukuku": [
      { name: "Elektrik Enerjisi Hukuku", minFee: 8000 },
      { name: "Doğalgaz Hukuku", minFee: 7000 },
      { name: "Yenilenebilir Enerji", minFee: 10000 },
      { name: "Maden Hukuku", minFee: 12000 },
      { name: "Petrol ve Gaz Hukuku", minFee: 15000 },
      { name: "Enerji Lisansları", minFee: 6000 }
    ],
    "Çevre Hukuku": [
      { name: "Çevre Kirliliği Davası", minFee: 8000 },
      { name: "ÇED Raporları", minFee: 6000 },
      { name: "Atık Yönetimi Hukuku", minFee: 5000 },
      { name: "Su Hukuku", minFee: 7000 },
      { name: "Orman Hukuku", minFee: 6000 },
      { name: "İklim Değişikliği Hukuku", minFee: 10000 }
    ],
    "Sağlık Hukuku": [
      { name: "Tıbbi Malpraktis", minFee: 10000 },
      { name: "Hasta Hakları", minFee: 6000 },
      { name: "İlaç Hukuku", minFee: 8000 },
      { name: "Sağlık Sigortası", minFee: 5000 },
      { name: "Biyomedikal Hukuk", minFee: 12000 },
      { name: "Sağlık Tesisleri Hukuku", minFee: 7000 }
    ],
    "Spor Hukuku": [
      { name: "Sporcu Sözleşmeleri", minFee: 8000 },
      { name: "Transfer Hukuku", minFee: 10000 },
      { name: "Doping Davaları", minFee: 12000 },
      { name: "Spor Kulübü Hukuku", minFee: 7000 },
      { name: "Spor Sponsorluk", minFee: 6000 },
      { name: "Hakem Kararları", minFee: 5000 }
    ],
    "Telif Hukuku": [
      { name: "Eser Sahibi Hakları", minFee: 6000 },
      { name: "Bağlantılı Haklar", minFee: 5000 },
      { name: "Telif İhlali Davası", minFee: 8000 },
      { name: "Yazılım Telif Hakkı", minFee: 10000 },
      { name: "Müzik Telif Hakkı", minFee: 7000 },
      { name: "Edebiyat Eserleri", minFee: 5000 }
    ],
    "Patent Hukuku": [
      { name: "Patent Başvurusu", minFee: 8000 },
      { name: "Patent İhlali Davası", minFee: 12000 },
      { name: "Faydalı Model", minFee: 6000 },
      { name: "Endüstriyel Tasarım", minFee: 7000 },
      { name: "Patent İptali", minFee: 10000 },
      { name: "Teknik Buluşlar", minFee: 9000 }
    ],
    "Marka Hukuku": [
      { name: "Marka Tescili", minFee: 5000 },
      { name: "Marka İhlali Davası", minFee: 8000 },
      { name: "Marka İptali", minFee: 7000 },
      { name: "Coğrafi İşaret", minFee: 6000 },
      { name: "Marka Lisansı", minFee: 5000 },
      { name: "Domain Uyuşmazlıkları", minFee: 4000 }
    ],
    "Rekabet Hukuku": [
      { name: "Haksız Rekabet", minFee: 10000 },
      { name: "Kartel İnceleme", minFee: 15000 },
      { name: "Birleşme ve Devralma", minFee: 20000 },
      { name: "Piyasada Hakimlik", minFee: 18000 },
      { name: "Rekabet Kurulu Davaları", minFee: 12000 },
      { name: "Tüketici Rekabeti", minFee: 8000 }
    ],
    "Bilişim Hukuku": [
      { name: "Veri Koruma ve KVKK", minFee: 8000 },
      { name: "Siber Güvenlik Hukuku", minFee: 10000 },
      { name: "E-Ticaret Hukuku", minFee: 6000 },
      { name: "Yazılım Lisans Sözleşmeleri", minFee: 7000 },
      { name: "Domain ve Hosting", minFee: 4000 },
      { name: "Sosyal Medya Hukuku", minFee: 5000 },
      { name: "Dijital İçerik Hukuku", minFee: 6000 },
      { name: "Blockchain ve Kripto", minFee: 12000 }
    ],
    "Finans Hukuku": [
      { name: "Sermaye Piyasası Hukuku", minFee: 12000 },
      { name: "Borsa İşlemleri", minFee: 10000 },
      { name: "Yatırım Danışmanlığı", minFee: 8000 },
      { name: "Fon Yönetimi", minFee: 9000 },
      { name: "Risk Yönetimi", minFee: 7000 },
      { name: "Finansal Türevler", minFee: 11000 },
      { name: "Leasing ve Faktoring", minFee: 6000 }
    ],
    "Bankacılık Hukuku": [
      { name: "Kredi Sözleşmeleri", minFee: 6000 },
      { name: "Mortgage ve Konut Kredisi", minFee: 7000 },
      { name: "Kredi Kartı Uyuşmazlıkları", minFee: 4000 },
      { name: "Banka Sorumluluk Davaları", minFee: 8000 },
      { name: "Mevduat Sigortası", minFee: 5000 },
      { name: "BDDK Düzenlemeleri", minFee: 9000 },
      { name: "Elektronik Bankacılık", minFee: 6000 }
    ],
    "Gümrük Hukuku": [
      { name: "Gümrük Vergileri", minFee: 6000 },
      { name: "İthalat-İhracat Hukuku", minFee: 7000 },
      { name: "Gümrük Birliği Hukuku", minFee: 8000 },
      { name: "Kaçakçılık Suçları", minFee: 10000 },
      { name: "Menşe Kuralları", minFee: 5000 },
      { name: "Tercihli Ticaret", minFee: 6000 },
      { name: "Serbest Bölgeler", minFee: 7000 }
    ],
    "Denizcilik Hukuku": [
      { name: "Deniz Ticareti Hukuku", minFee: 10000 },
      { name: "Gemi İpoteği", minFee: 8000 },
      { name: "Deniz Sigortaları", minFee: 9000 },
      { name: "Kargo ve Navlun", minFee: 7000 },
      { name: "Deniz Kazaları", minFee: 12000 },
      { name: "Liman Hukuku", minFee: 8000 },
      { name: "Balıkçılık Hukuku", minFee: 6000 }
    ],
    "Havacılık Hukuku": [
      { name: "Havayolu Yolcu Hakları", minFee: 6000 },
      { name: "Uçak Kazaları", minFee: 15000 },
      { name: "Havacılık Sigortaları", minFee: 10000 },
      { name: "Hava Kargo Taşımacılığı", minFee: 8000 },
      { name: "Havaalanı İşletmeciliği", minFee: 9000 },
      { name: "SHGM Düzenlemeleri", minFee: 7000 },
      { name: "Drone ve İHA Hukuku", minFee: 8000 }
    ],
    "İnsan Hakları": [
      { name: "Avrupa İnsan Hakları Mahkemesi", minFee: 12000 },
      { name: "Anayasal Haklar İhlali", minFee: 10000 },
      { name: "İfade Özgürlüğü", minFee: 8000 },
      { name: "Özel Yaşamın Gizliliği", minFee: 7000 },
      { name: "Ayrımcılık Yasağı", minFee: 6000 },
      { name: "Mülteci ve Sığınmacı Hukuku", minFee: 8000 },
      { name: "Çocuk Hakları", minFee: 7000 }
    ],
    "Anayasa Hukuku": [
      { name: "Anayasa Mahkemesi Başvurusu", minFee: 15000 },
      { name: "Bireysel Başvuru", minFee: 10000 },
      { name: "Norm Denetimi", minFee: 12000 },
      { name: "Temel Haklar ve Özgürlükler", minFee: 9000 },
      { name: "Devlet Örgütü Hukuku", minFee: 8000 },
      { name: "Seçim Hukuku", minFee: 7000 },
      { name: "Parti Kapatma Davaları", minFee: 20000 }
    ],
    "Tıbbi Malpraktis": [
      { name: "Ameliyat Hatası", minFee: 15000 },
      { name: "Tanı Hatası", minFee: 12000 },
      { name: "İlaç Hatası", minFee: 10000 },
      { name: "Doğum Komplikasyonları", minFee: 18000 },
      { name: "Anestezi Hatası", minFee: 16000 },
      { name: "Enfeksiyon Kaynaklı", minFee: 14000 },
      { name: "Ölümle Sonuçlanan", minFee: 25000 }
    ],
    "İnşaat Hukuku": [
      { name: "Yapı Denetim Hukuku", minFee: 8000 },
      { name: "İnşaat Sözleşmeleri", minFee: 10000 },
      { name: "Yapı Hasarları", minFee: 12000 },
      { name: "Müteahhitlik Hukuku", minFee: 9000 },
      { name: "İmar Planı Uyuşmazlıkları", minFee: 11000 },
      { name: "Yapı Kullanma İzni", minFee: 6000 },
      { name: "Yapı Kooperatifleri", minFee: 8000 },
      { name: "Kentsel Dönüşüm", minFee: 15000 }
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
      // Log error without sensitive data
      console.error('Error fetching client data');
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
      // Log error without sensitive data
      console.error('Error fetching minimum prices');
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
      // Log error without sensitive data
      console.error('Error checking daily limit');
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

  const containsContactInfo = (text: string) => {
    // Check for phone numbers (various Turkish formats)
    const phoneRegex = /(\+90|0)?\s?[5][0-9]{2}\s?[0-9]{3}\s?[0-9]{2}\s?[0-9]{2}|(\+90|0)?\s?[2-4][0-9]{2}\s?[0-9]{3}\s?[0-9]{2}\s?[0-9]{2}|[0-9]{10,11}/;
    
    // Check for email addresses
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    
    return phoneRegex.test(text) || emailRegex.test(text);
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

    setLoading(true);

    try {
      // Validate with Zod
      const validatedData = caseListingSchema.parse(formData);
      
      const minPrice = getMinPrice(validatedData.specialization, validatedData.subSpecialization);
      const budget = parseFloat(validatedData.budget);

      if (budget < minPrice) {
        toast({
          title: "Yetersiz Bütçe",
          description: `${validatedData.specialization} için minimum bütçe ${minPrice} TL olmalıdır`,
          variant: "destructive"
        });
        setLoading(false);
        return;
      }

      const { error } = await supabase
        .from('case_listings')
        .insert({
          client_id: clientId,
          title: validatedData.title,
          description: validatedData.description,
          specialization: validatedData.subSpecialization || validatedData.specialization,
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
      if ((error as any)?.issues) {
        // Zod validation error
        const zodError = error as ZodError;
        toast({
          title: "Doğrulama Hatası",
          description: zodError.issues[0]?.message || "Lütfen bilgilerinizi kontrol edin",
          variant: "destructive"
        });
      } else {
        // Log error without sensitive data
        console.error('Error creating case listing');
        toast({
          title: "Hata",
          description: "Dava ilanı oluşturulamadı",
          variant: "destructive"
        });
      }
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
                    {spec}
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