import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Plus, Pencil, Trash2, Scale, FileText, Users, Building, Heart, Shield, DollarSign, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

// TBB Asgari Brüt Ücret Tarifesi (2024)
const TBB_BASE_RATES: Record<string, number> = {
  consultation: 3500,
  representation: 7000,
  contract_drafting: 5000,
  legal_opinion: 4000,
  mediation: 6000,
  enforcement: 8000,
  appeal: 9000,
  investigation: 5500,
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
  service_name: string;
  price: number;
  duration: number | null;
  description: string | null;
  is_active: boolean | null;
}

const LawyerServicesManager: React.FC = () => {
  const [services, setServices] = useState<LawyerService[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<LawyerService | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lawyerId, setLawyerId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    serviceType: '',
    customName: '',
    price: 0,
    duration: 60,
    description: '',
    isActive: true,
  });
  
  const { toast } = useToast();
  const { user } = useAuth();

  // Fetch lawyer ID and services
  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      
      try {
        // Get lawyer ID
        const { data: lawyerData, error: lawyerError } = await supabase
          .from('lawyers')
          .select('id')
          .eq('user_id', user.id)
          .maybeSingle();
        
        if (lawyerError) throw lawyerError;
        if (!lawyerData) {
          setLoading(false);
          return;
        }
        
        setLawyerId(lawyerData.id);
        
        // Fetch services
        const { data: servicesData, error: servicesError } = await supabase
          .from('lawyer_services')
          .select('*')
          .eq('lawyer_id', lawyerData.id)
          .order('created_at', { ascending: false });
        
        if (servicesError) throw servicesError;
        setServices(servicesData || []);
      } catch (error) {
        console.error('Error fetching services:', error);
        toast({
          title: "Hata",
          description: "Hizmetler yüklenirken bir hata oluştu.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [user]);

  const getServiceInfo = (serviceType: string) => {
    return LEGAL_SERVICE_TYPES.find(s => s.id === serviceType) || LEGAL_SERVICE_TYPES[0];
  };

  const getServiceTypeFromName = (serviceName: string) => {
    const found = LEGAL_SERVICE_TYPES.find(s => s.name === serviceName || s.id === serviceName);
    return found?.id || 'consultation';
  };

  const handleAddService = () => {
    setEditingService(null);
    setFormData({
      serviceType: '',
      customName: '',
      price: 0,
      duration: 60,
      description: '',
      isActive: true,
    });
    setIsDialogOpen(true);
  };

  const handleEditService = (service: LawyerService) => {
    setEditingService(service);
    const serviceType = getServiceTypeFromName(service.service_name);
    setFormData({
      serviceType,
      customName: service.service_name,
      price: service.price,
      duration: service.duration || 60,
      description: service.description || '',
      isActive: service.is_active ?? true,
    });
    setIsDialogOpen(true);
  };

  const handleDeleteService = async (serviceId: string) => {
    if (!lawyerId) return;
    
    try {
      const { error } = await supabase
        .from('lawyer_services')
        .delete()
        .eq('id', serviceId)
        .eq('lawyer_id', lawyerId);
      
      if (error) throw error;
      
      setServices(services.filter(s => s.id !== serviceId));
      toast({
        title: "Hizmet silindi",
        description: "Hizmet başarıyla kaldırıldı.",
      });
    } catch (error) {
      console.error('Error deleting service:', error);
      toast({
        title: "Hata",
        description: "Hizmet silinirken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  const handleSaveService = async () => {
    if (!lawyerId) {
      toast({
        title: "Hata",
        description: "Avukat profili bulunamadı.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.serviceType) {
      toast({
        title: "Hata",
        description: "Lütfen bir hizmet türü seçin.",
        variant: "destructive",
      });
      return;
    }

    const serviceInfo = getServiceInfo(formData.serviceType);
    if (formData.price < serviceInfo.baseRate) {
      toast({
        title: "Hata",
        description: `Ücret TBB asgari tutarından (${serviceInfo.baseRate.toLocaleString('tr-TR')} TL) az olamaz.`,
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    
    try {
      const serviceName = formData.customName || serviceInfo.name;
      
      if (editingService) {
        // Update existing service
        const { error } = await supabase
          .from('lawyer_services')
          .update({
            service_name: serviceName,
            price: formData.price,
            duration: formData.duration,
            description: formData.description || null,
            is_active: formData.isActive,
          })
          .eq('id', editingService.id)
          .eq('lawyer_id', lawyerId);
        
        if (error) throw error;
        
        setServices(services.map(s => 
          s.id === editingService.id 
            ? { 
                ...s, 
                service_name: serviceName,
                price: formData.price,
                duration: formData.duration,
                description: formData.description || null,
                is_active: formData.isActive,
              }
            : s
        ));
        
        toast({
          title: "Hizmet güncellendi",
          description: "Hizmet bilgileri başarıyla güncellendi.",
        });
      } else {
        // Create new service
        const { data, error } = await supabase
          .from('lawyer_services')
          .insert({
            lawyer_id: lawyerId,
            service_name: serviceName,
            price: formData.price,
            duration: formData.duration,
            description: formData.description || null,
            is_active: formData.isActive,
          })
          .select()
          .single();
        
        if (error) throw error;
        
        setServices([data, ...services]);
        toast({
          title: "Hizmet eklendi",
          description: "Yeni hizmet başarıyla eklendi.",
        });
      }
      
      setIsDialogOpen(false);
    } catch (error) {
      console.error('Error saving service:', error);
      toast({
        title: "Hata",
        description: "Hizmet kaydedilirken bir hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleServiceTypeChange = (serviceType: string) => {
    const serviceInfo = getServiceInfo(serviceType);
    setFormData({
      ...formData,
      serviceType,
      price: serviceInfo.baseRate,
      customName: serviceInfo.name,
    });
  };

  const getIconForService = (serviceName: string) => {
    const found = LEGAL_SERVICE_TYPES.find(s => 
      s.name === serviceName || serviceName.toLowerCase().includes(s.id.replace('_', ' '))
    );
    return found?.icon || Scale;
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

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
                              (Min: {service.baseRate.toLocaleString('tr-TR')} TL)
                            </span>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="customName">Hizmet Adı</Label>
                <Input
                  id="customName"
                  value={formData.customName}
                  onChange={(e) => setFormData({...formData, customName: e.target.value})}
                  placeholder="Hizmet için isim"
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
                      TBB Asgari: {getServiceInfo(formData.serviceType).baseRate.toLocaleString('tr-TR')} TL
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="duration">Süre (dakika)</Label>
                  <Select 
                    value={formData.duration.toString()} 
                    onValueChange={(value) => setFormData({...formData, duration: Number(value)})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30">30 dakika</SelectItem>
                      <SelectItem value="45">45 dakika</SelectItem>
                      <SelectItem value="60">60 dakika</SelectItem>
                      <SelectItem value="90">90 dakika</SelectItem>
                      <SelectItem value="120">120 dakika</SelectItem>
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
                <Button onClick={handleSaveService} disabled={saving} className="flex-1">
                  {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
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
              const Icon = getIconForService(service.service_name);
              return (
                <div key={service.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-secondary/50 transition-colors">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{service.service_name}</p>
                      <p className="text-sm text-muted-foreground">
                        Süre: {service.duration || 60} dakika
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
                    </div>
                    
                    <Badge variant={service.is_active ? "default" : "secondary"}>
                      {service.is_active ? "Aktif" : "Pasif"}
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
