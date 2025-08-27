import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Plus, Pencil, Trash2, Scale, FileText, Users, Building, Heart, Shield, DollarSign } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// TBB Asgari Brüt Ücret Tarifesi (2024)
const TBB_BASE_RATES = {
  consultation: 3500, // Danışmanlık
  representation: 7000, // Mahkemede temsil
  contract_drafting: 5000, // Sözleşme hazırlama
  legal_opinion: 4000, // Hukuki görüş
  mediation: 6000, // Arabuluculuk
  enforcement: 8000, // İcra takibi
  appeal: 9000, // İstinaf/Temyiz
  investigation: 5500, // Araştırma/İnceleme
};

// Tüm avukatlık hizmeti türleri
const LEGAL_SERVICE_TYPES = [
  { id: 'consultation', name: 'Hukuki Danışmanlık', icon: Scale, baseRate: TBB_BASE_RATES.consultation },
  { id: 'civil_representation', name: 'Hukuk Mahkemesi Temsili', icon: Scale, baseRate: TBB_BASE_RATES.representation },
  { id: 'criminal_representation', name: 'Ceza Mahkemesi Temsili', icon: Shield, baseRate: TBB_BASE_RATES.representation },
  { id: 'family_law', name: 'Aile Hukuku (Boşanma, Velayet)', icon: Heart, baseRate: TBB_BASE_RATES.representation },
  { id: 'inheritance_law', name: 'Miras Hukuku', icon: FileText, baseRate: TBB_BASE_RATES.representation },
  { id: 'labor_law', name: 'İş Hukuku', icon: Users, baseRate: TBB_BASE_RATES.representation },
  { id: 'commercial_law', name: 'Ticaret Hukuku', icon: Building, baseRate: TBB_BASE_RATES.representation },
  { id: 'real_estate_law', name: 'Gayrimenkul Hukuku', icon: Building, baseRate: TBB_BASE_RATES.representation },
  { id: 'contract_drafting', name: 'Sözleşme Hazırlama', icon: FileText, baseRate: TBB_BASE_RATES.contract_drafting },
  { id: 'legal_opinion', name: 'Hukuki Görüş Yazısı', icon: FileText, baseRate: TBB_BASE_RATES.legal_opinion },
  { id: 'enforcement', name: 'İcra Takibi', icon: DollarSign, baseRate: TBB_BASE_RATES.enforcement },
  { id: 'appeal', name: 'İstinaf/Temyiz Başvurusu', icon: Scale, baseRate: TBB_BASE_RATES.appeal },
  { id: 'mediation', name: 'Arabuluculuk', icon: Users, baseRate: TBB_BASE_RATES.mediation },
  { id: 'due_diligence', name: 'Hukuki Araştırma (Due Diligence)', icon: FileText, baseRate: TBB_BASE_RATES.investigation },
  { id: 'corporate_law', name: 'Şirketler Hukuku', icon: Building, baseRate: TBB_BASE_RATES.representation },
  { id: 'bankruptcy_law', name: 'İflas ve İcra Hukuku', icon: DollarSign, baseRate: TBB_BASE_RATES.enforcement },
  { id: 'tax_law', name: 'Vergi Hukuku', icon: DollarSign, baseRate: TBB_BASE_RATES.representation },
  { id: 'administrative_law', name: 'İdare Hukuku', icon: Shield, baseRate: TBB_BASE_RATES.representation },
  { id: 'intellectual_property', name: 'Fikri Mülkiyet Hukuku', icon: Shield, baseRate: TBB_BASE_RATES.representation },
  { id: 'consumer_law', name: 'Tüketici Hukuku', icon: Shield, baseRate: TBB_BASE_RATES.representation },
  { id: 'data_protection', name: 'Kişisel Verilerin Korunması (KVKK)', icon: Shield, baseRate: TBB_BASE_RATES.legal_opinion },
  { id: 'competition_law', name: 'Rekabet Hukuku', icon: Building, baseRate: TBB_BASE_RATES.representation },
  { id: 'banking_law', name: 'Bankacılık Hukuku', icon: DollarSign, baseRate: TBB_BASE_RATES.representation },
  { id: 'insurance_law', name: 'Sigorta Hukuku', icon: Shield, baseRate: TBB_BASE_RATES.representation },
  { id: 'energy_law', name: 'Enerji Hukuku', icon: Building, baseRate: TBB_BASE_RATES.representation },
];

interface LawyerService {
  id: string;
  serviceType: string;
  customName?: string;
  price: number;
  duration: string;
  description: string;
  isActive: boolean;
}

const LawyerServicesManager: React.FC = () => {
  const [services, setServices] = useState<LawyerService[]>([
    {
      id: '1',
      serviceType: 'consultation',
      price: 3500,
      duration: '60 dakika',
      description: 'Hukuki danışmanlık hizmeti',
      isActive: true,
    },
  ]);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<LawyerService | null>(null);
  const [formData, setFormData] = useState({
    serviceType: '',
    customName: '',
    price: 0,
    duration: '',
    description: '',
    isActive: true,
  });
  
  const { toast } = useToast();

  const getServiceInfo = (serviceType: string) => {
    return LEGAL_SERVICE_TYPES.find(s => s.id === serviceType) || LEGAL_SERVICE_TYPES[0];
  };

  const handleAddService = () => {
    setEditingService(null);
    setFormData({
      serviceType: '',
      customName: '',
      price: 0,
      duration: '60 dakika',
      description: '',
      isActive: true,
    });
    setIsDialogOpen(true);
  };

  const handleEditService = (service: LawyerService) => {
    setEditingService(service);
    setFormData({
      serviceType: service.serviceType,
      customName: service.customName || '',
      price: service.price,
      duration: service.duration,
      description: service.description,
      isActive: service.isActive,
    });
    setIsDialogOpen(true);
  };

  const handleDeleteService = (serviceId: string) => {
    setServices(services.filter(s => s.id !== serviceId));
    toast({
      title: "Hizmet silindi",
      description: "Hizmet başarıyla kaldırıldı.",
    });
  };

  const handleSaveService = () => {
    if (!formData.serviceType || formData.price < TBB_BASE_RATES[formData.serviceType as keyof typeof TBB_BASE_RATES]) {
      const serviceInfo = getServiceInfo(formData.serviceType);
      toast({
        title: "Hata",
        description: `Ücret TBB asgari tutarından (${serviceInfo.baseRate} TL) az olamaz.`,
        variant: "destructive",
      });
      return;
    }

    if (editingService) {
      setServices(services.map(s => 
        s.id === editingService.id 
          ? { ...s, ...formData }
          : s
      ));
      toast({
        title: "Hizmet güncellendi",
        description: "Hizmet bilgileri başarıyla güncellendi.",
      });
    } else {
      const newService: LawyerService = {
        id: Date.now().toString(),
        ...formData,
      };
      setServices([...services, newService]);
      toast({
        title: "Hizmet eklendi",
        description: "Yeni hizmet başarıyla eklendi.",
      });
    }
    
    setIsDialogOpen(false);
  };

  const handleServiceTypeChange = (serviceType: string) => {
    const serviceInfo = getServiceInfo(serviceType);
    setFormData({
      ...formData,
      serviceType,
      price: serviceInfo.baseRate,
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Hizmetlerim</CardTitle>
          <CardDescription>
            Sunduğunuz hukuki hizmetleri yönetin. Tüm fiyatlar TBB asgari brüt ücret tarifesine uygundur.
          </CardDescription>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAddService} className="bg-primary hover:bg-primary/90">
              <Plus className="w-4 h-4 mr-2" />
              Yeni Hizmet Ekle
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingService ? 'Hizmet Düzenle' : 'Yeni Hizmet Ekle'}
              </DialogTitle>
              <DialogDescription>
                Hukuki hizmet bilgilerini girin. Fiyatlar TBB asgari brüt ücret tarifesine uygun olmalıdır.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="serviceType">Hizmet Türü</Label>
                <Select value={formData.serviceType} onValueChange={handleServiceTypeChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Hizmet türü seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {LEGAL_SERVICE_TYPES.map((service) => {
                      const Icon = service.icon;
                      return (
                        <SelectItem key={service.id} value={service.id}>
                          <div className="flex items-center">
                            <Icon className="w-4 h-4 mr-2" />
                            {service.name}
                            <span className="ml-2 text-xs text-muted-foreground">
                              (Min: {service.baseRate} TL)
                            </span>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="customName">Özel İsim (İsteğe bağlı)</Label>
                <Input
                  id="customName"
                  value={formData.customName}
                  onChange={(e) => setFormData({...formData, customName: e.target.value})}
                  placeholder="Hizmet için özel isim"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Ücret (TL)</Label>
                  <Input
                    id="price"
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: Number(e.target.value)})}
                    min={formData.serviceType ? getServiceInfo(formData.serviceType).baseRate : 0}
                  />
                  {formData.serviceType && (
                    <p className="text-xs text-muted-foreground mt-1">
                      TBB Asgari: {getServiceInfo(formData.serviceType).baseRate} TL
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="duration">Süre</Label>
                  <Select value={formData.duration} onValueChange={(value) => setFormData({...formData, duration: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30 dakika">30 dakika</SelectItem>
                      <SelectItem value="45 dakika">45 dakika</SelectItem>
                      <SelectItem value="60 dakika">60 dakika</SelectItem>
                      <SelectItem value="90 dakika">90 dakika</SelectItem>
                      <SelectItem value="120 dakika">120 dakika</SelectItem>
                      <SelectItem value="Proje bazlı">Proje bazlı</SelectItem>
                      <SelectItem value="Saatlik">Saatlik</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="description">Açıklama</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Hizmet açıklaması"
                  rows={3}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({...formData, isActive: checked})}
                />
                <Label htmlFor="isActive">Hizmet aktif</Label>
              </div>

              <div className="flex space-x-2 pt-4">
                <Button onClick={handleSaveService} className="flex-1">
                  {editingService ? 'Güncelle' : 'Kaydet'}
                </Button>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
                  İptal
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      
      <CardContent>
        {services.length === 0 ? (
          <div className="text-center py-8">
            <Scale className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Henüz hizmet eklenmemiş</p>
            <p className="text-sm text-muted-foreground">Sunduğunuz hukuki hizmetleri ekleyerek başlayın</p>
          </div>
        ) : (
          <div className="space-y-4">
            {services.map((service) => {
              const serviceInfo = getServiceInfo(service.serviceType);
              const Icon = serviceInfo.icon;
              return (
                <div key={service.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-secondary/50 transition-colors">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {service.customName || serviceInfo.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Süre: {service.duration}
                      </p>
                      {service.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {service.description}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="font-bold text-primary text-lg">
                        {service.price.toLocaleString('tr-TR')} TL
                      </p>
                      <p className="text-xs text-muted-foreground">
                        TBB Min: {serviceInfo.baseRate.toLocaleString('tr-TR')} TL
                      </p>
                    </div>
                    
                    <Badge variant={service.isActive ? "default" : "secondary"}>
                      {service.isActive ? "Aktif" : "Pasif"}
                    </Badge>
                    
                    <div className="flex space-x-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleEditService(service)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleDeleteService(service.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default LawyerServicesManager;