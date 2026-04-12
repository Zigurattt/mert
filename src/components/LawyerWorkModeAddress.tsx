import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { Loader2, MapPin, Building, Wifi, AlertCircle, CheckCircle2 } from "lucide-react";
import { TURKISH_PROVINCES, PROVINCE_LIST } from "@/constants/turkishLocations";
import { useToast } from "@/hooks/use-toast";

export type WorkMode = 'office' | 'online' | 'hybrid';

export interface AddressData {
  workMode: WorkMode;
  addressCity: string;
  addressDistrict: string;
  addressNeighborhood: string;
  addressStreet: string;
  addressRoad: string;
  buildingNo: string;
  apartmentNo: string;
  addressFull: string;
  officeLat: number | null;
  officeLng: number | null;
}

interface LawyerWorkModeAddressProps {
  initialData?: Partial<AddressData>;
  onChange: (data: AddressData) => void;
  onValidation?: (isValid: boolean) => void;
}

const WORK_MODE_OPTIONS = [
  { value: 'office' as WorkMode, label: 'Ofisten / Yüz yüze', icon: Building, description: 'Sadece ofis ortamında görüşme' },
  { value: 'online' as WorkMode, label: 'Sadece Online', icon: Wifi, description: 'Video konferans ile görüşme' },
  { value: 'hybrid' as WorkMode, label: 'Online + Ofis', icon: MapPin, description: 'Her iki seçenek mevcut' },
];

export const LawyerWorkModeAddress = ({
  initialData,
  onChange,
  onValidation,
}: LawyerWorkModeAddressProps) => {
  const { toast } = useToast();
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [geocodeStatus, setGeocodeStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const [data, setData] = useState<AddressData>({
    workMode: initialData?.workMode || 'hybrid',
    addressCity: initialData?.addressCity || '',
    addressDistrict: initialData?.addressDistrict || '',
    addressNeighborhood: initialData?.addressNeighborhood || '',
    addressStreet: initialData?.addressStreet || '',
    addressRoad: initialData?.addressRoad || '',
    buildingNo: initialData?.buildingNo || '',
    apartmentNo: initialData?.apartmentNo || '',
    addressFull: initialData?.addressFull || '',
    officeLat: initialData?.officeLat || null,
    officeLng: initialData?.officeLng || null,
  });

  const districts = data.addressCity ? TURKISH_PROVINCES[data.addressCity] || [] : [];
  const requiresAddress = data.workMode !== 'online';

  // Validate and notify parent
  useEffect(() => {
    if (onValidation) {
      if (!requiresAddress) {
        onValidation(true);
      } else {
        const isValid = !!(
          data.addressCity &&
          data.addressDistrict &&
          data.addressStreet &&
          data.buildingNo
        );
        onValidation(isValid);
      }
    }
  }, [data, requiresAddress, onValidation]);

  // Notify parent of changes
  useEffect(() => {
    onChange(data);
  }, [data, onChange]);

  const handleChange = useCallback((field: keyof AddressData, value: any) => {
    setData(prev => {
      const newData = { ...prev, [field]: value };
      
      // Reset district when city changes
      if (field === 'addressCity') {
        newData.addressDistrict = '';
      }
      
      // Clear coordinates when address changes
      if (['addressCity', 'addressDistrict', 'addressStreet', 'addressRoad', 'buildingNo'].includes(field)) {
        newData.officeLat = null;
        newData.officeLng = null;
        setGeocodeStatus('idle');
      }
      
      return newData;
    });
  }, []);

  const geocodeAddress = useCallback(async () => {
    if (!data.addressCity || !data.addressDistrict || !data.addressStreet) {
      toast({
        title: "Eksik Bilgi",
        description: "Lütfen en az il, ilçe ve cadde bilgilerini girin.",
        variant: "destructive",
      });
      return;
    }

    setIsGeocoding(true);
    setGeocodeStatus('idle');

    try {
      // Build address string for geocoding
      const addressParts = [
        data.buildingNo,
        data.addressRoad,
        data.addressStreet,
        data.addressNeighborhood,
        data.addressDistrict,
        data.addressCity,
        'Türkiye'
      ].filter(Boolean);
      
      const addressString = addressParts.join(', ');
      
      // Use Nominatim for geocoding (OpenStreetMap)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(addressString)}&limit=1&countrycodes=tr`,
        {
          headers: {
            'Accept-Language': 'tr',
          },
        }
      );

      if (!response.ok) {
        throw new Error('Geocoding failed');
      }

      const results = await response.json();

      if (results.length > 0) {
        const { lat, lon } = results[0];
        setData(prev => ({
          ...prev,
          officeLat: parseFloat(lat),
          officeLng: parseFloat(lon),
        }));
        setGeocodeStatus('success');
        toast({
          title: "Konum Bulundu",
          description: "Ofis konumunuz haritada gösterilebilir.",
        });
      } else {
        setGeocodeStatus('error');
        toast({
          title: "Konum Bulunamadı",
          description: "Adres bulunamadı, lütfen alanları kontrol edin.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      setGeocodeStatus('error');
      toast({
        title: "Hata",
        description: "Konum belirlenirken bir hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setIsGeocoding(false);
    }
  }, [data, toast]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building className="w-5 h-5 text-primary" />
          Çalışma Şekli ve Ofis Konumu
        </CardTitle>
        <CardDescription>
          Müvekkillerin sizinle nasıl görüşebileceğini belirleyin
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 p-4 sm:p-6">
        {/* Work Mode Selection */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Hizmet Türü <span className="text-primary">*</span></Label>
          <RadioGroup
            value={data.workMode}
            onValueChange={(value) => handleChange('workMode', value as WorkMode)}
            className="grid grid-cols-3 gap-2"
          >
            {WORK_MODE_OPTIONS.map((option) => (
              <label
                key={option.value}
                className={`
                  relative flex flex-col items-center p-2 sm:p-3 rounded-lg border-2 cursor-pointer
                  transition-all duration-200 hover:border-primary/50
                  ${data.workMode === option.value 
                    ? 'border-primary bg-primary/5' 
                    : 'border-border hover:bg-muted/50'}
                `}
              >
                <RadioGroupItem value={option.value} className="sr-only" />
                <option.icon className={`w-5 h-5 sm:w-6 sm:h-6 mb-1 ${data.workMode === option.value ? 'text-primary' : 'text-muted-foreground'}`} />
                <span className="font-medium text-xs sm:text-sm text-center">{option.label}</span>
                <span className="text-[10px] sm:text-xs text-muted-foreground text-center mt-0.5 hidden sm:block">{option.description}</span>
              </label>
            ))}
          </RadioGroup>
        </div>

        {/* Address Fields - Only show if not online-only */}
        {requiresAddress && (
          <>
            <div className="pt-4 border-t">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="w-5 h-5 text-primary" />
                <Label className="text-base font-medium">Ofis Adresi <span className="text-primary">*</span></Label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="addressCity">İl <span className="text-primary">*</span></Label>
                  <Select
                    value={data.addressCity}
                    onValueChange={(value) => handleChange('addressCity', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="İl seçiniz" />
                    </SelectTrigger>
                    <SelectContent className="max-h-60">
                      {PROVINCE_LIST.map((province) => (
                        <SelectItem key={province} value={province}>{province}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="addressDistrict">İlçe <span className="text-primary">*</span></Label>
                  <Select
                    value={data.addressDistrict}
                    onValueChange={(value) => handleChange('addressDistrict', value)}
                    disabled={!data.addressCity}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={data.addressCity ? "İlçe seçiniz" : "Önce il seçin"} />
                    </SelectTrigger>
                    <SelectContent className="max-h-60">
                      {districts.map((district) => (
                        <SelectItem key={district} value={district}>{district}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="addressNeighborhood">Mahalle</Label>
                  <Input
                    id="addressNeighborhood"
                    value={data.addressNeighborhood}
                    onChange={(e) => handleChange('addressNeighborhood', e.target.value)}
                    placeholder="Örn: Yenişehir Mah."
                  />
                </div>

                <div>
                  <Label htmlFor="addressStreet">Cadde <span className="text-primary">*</span></Label>
                  <Input
                    id="addressStreet"
                    value={data.addressStreet}
                    onChange={(e) => handleChange('addressStreet', e.target.value)}
                    placeholder="Örn: Atatürk Cad."
                  />
                </div>

                <div>
                  <Label htmlFor="addressRoad">Sokak</Label>
                  <Input
                    id="addressRoad"
                    value={data.addressRoad}
                    onChange={(e) => handleChange('addressRoad', e.target.value)}
                    placeholder="Örn: 123. Sok."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="buildingNo">Bina No <span className="text-primary">*</span></Label>
                    <Input
                      id="buildingNo"
                      value={data.buildingNo}
                      onChange={(e) => handleChange('buildingNo', e.target.value)}
                      placeholder="Örn: 42"
                    />
                  </div>
                  <div>
                    <Label htmlFor="apartmentNo">Daire No</Label>
                    <Input
                      id="apartmentNo"
                      value={data.apartmentNo}
                      onChange={(e) => handleChange('apartmentNo', e.target.value)}
                      placeholder="Örn: 5"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <Label htmlFor="addressFull">Açık Adres (Opsiyonel)</Label>
                <Textarea
                  id="addressFull"
                  value={data.addressFull}
                  onChange={(e) => handleChange('addressFull', e.target.value)}
                  placeholder="Ek açıklama, yol tarifi vb."
                  rows={2}
                />
              </div>

              {/* Geocode Button */}
              <div className="mt-4 flex items-center gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={geocodeAddress}
                  disabled={isGeocoding || !data.addressCity || !data.addressDistrict || !data.addressStreet}
                >
                  {isGeocoding ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Konum Belirleniyor...
                    </>
                  ) : (
                    <>
                      <MapPin className="w-4 h-4 mr-2" />
                      Harita Konumunu Belirle
                    </>
                  )}
                </Button>

                {geocodeStatus === 'success' && (
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Konum belirlendi</span>
                  </div>
                )}

                {geocodeStatus === 'error' && (
                  <div className="flex items-center gap-2 text-sm text-destructive">
                    <AlertCircle className="w-4 h-4" />
                    <span>Konum bulunamadı</span>
                  </div>
                )}
              </div>

              {data.officeLat && data.officeLng && (
                <p className="text-xs text-muted-foreground mt-2">
                  Koordinatlar: {data.officeLat.toFixed(6)}, {data.officeLng.toFixed(6)}
                </p>
              )}
            </div>
          </>
        )}

        {/* Info message for online-only */}
        {!requiresAddress && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
            <Wifi className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <p className="text-sm font-medium">Sadece Online Görüşme</p>
              <p className="text-sm text-muted-foreground mt-1">
                Sadece online çalışma modunu seçtiniz. Müvekkiller randevu kartınızda konum bilgisi görmeyecek.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default LawyerWorkModeAddress;
