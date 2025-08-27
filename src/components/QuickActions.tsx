import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Plus, User, CreditCard, Clock, Mail, Phone, FileText, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

interface NewRequest {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  serviceType: string;
  preferredDate: Date;
  preferredTime: string;
  message: string;
  urgency: 'low' | 'medium' | 'high';
  createdAt: Date;
  status: 'new' | 'reviewed' | 'responded';
}

interface QuickActionsProps {
  onTabChange: (tab: string) => void;
  activeTab: string;
}

const QuickActions: React.FC<QuickActionsProps> = ({ onTabChange, activeTab }) => {
  const [isNewRequestsOpen, setIsNewRequestsOpen] = useState(false);
  const [isFeeManagementOpen, setIsFeeManagementOpen] = useState(false);
  const { toast } = useToast();

  // Mock data for new requests
  const [newRequests] = useState<NewRequest[]>([
    {
      id: '1',
      clientName: 'Mehmet Özkan',
      clientEmail: 'mehmet@email.com',
      clientPhone: '+90 532 111 2233',
      serviceType: 'Boşanma Davası Danışmanlığı',
      preferredDate: new Date(),
      preferredTime: '14:00',
      message: 'Boşanma süreci hakkında detaylı bilgi almak istiyorum. Çocuk velayeti konusunda da danışmanlık gerekli.',
      urgency: 'high',
      createdAt: new Date(),
      status: 'new',
    },
    {
      id: '2',
      clientName: 'Ayşe Kaya',
      clientEmail: 'ayse@email.com',
      clientPhone: '+90 533 444 5566',
      serviceType: 'İş Hukuku Danışmanlığı',
      preferredDate: new Date(),
      preferredTime: '10:00',
      message: 'İş yerinde mobbing yaşıyorum. Hukuki haklarım nelerdir?',
      urgency: 'medium',
      createdAt: new Date(),
      status: 'new',
    },
    {
      id: '3',
      clientName: 'Ali Yıldız',
      clientEmail: 'ali@email.com',
      clientPhone: '+90 534 777 8899',
      serviceType: 'Miras Hukuku',
      preferredDate: new Date(),
      preferredTime: '16:00',
      message: 'Babamın mirasıyla ilgili hukuki süreç hakkında bilgi almak istiyorum.',
      urgency: 'low',
      createdAt: new Date(),
      status: 'new',
    },
  ]);

  const urgencyColors = {
    low: 'bg-green-500',
    medium: 'bg-yellow-500',
    high: 'bg-red-500',
  };

  const urgencyLabels = {
    low: 'Düşük',
    medium: 'Orta',
    high: 'Yüksek',
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'new-requests':
        setIsNewRequestsOpen(true);
        break;
      case 'calendar':
        onTabChange('calendar');
        toast({
          title: "Takvim açıldı",
          description: "Müsaitlik takviminizi görüntüleyebilirsiniz.",
        });
        break;
      case 'profile':
        onTabChange('profile');
        toast({
          title: "Profil düzenleme",
          description: "Profil bilgilerinizi güncelleyebilirsiniz.",
        });
        break;
      case 'fees':
        setIsFeeManagementOpen(true);
        break;
    }
  };

  const handleRequestResponse = (requestId: string, action: 'accept' | 'decline') => {
    if (action === 'accept') {
      toast({
        title: "Talep kabul edildi",
        description: "Müvekkil ile randevu için iletişime geçilecek.",
      });
    } else {
      toast({
        title: "Talep reddedildi",
        description: "Müvekkil bilgilendirilecek.",
      });
    }
    // Here you would typically update the request status in your backend
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Hızlı Eylemler</CardTitle>
          <CardDescription>
            Sık kullandığınız işlemlere anında erişin.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div 
              className="text-center p-6 border rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer"
              onClick={() => handleQuickAction('new-requests')}
            >
              <div className="w-12 h-12 bg-blue-500 rounded-lg mx-auto mb-3 flex items-center justify-center">
                <Plus className="w-6 h-6 text-white" />
              </div>
              <p className="font-medium">Yeni Talepleri</p>
              <p className="font-medium">Görüntüle</p>
              {newRequests.filter(r => r.status === 'new').length > 0 && (
                <Badge className="mt-2 bg-red-500 animate-pulse">
                  {newRequests.filter(r => r.status === 'new').length} yeni
                </Badge>
              )}
            </div>
            
            <div 
              className="text-center p-6 border rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer"
              onClick={() => handleQuickAction('calendar')}
            >
              <div className="w-12 h-12 bg-purple-500 rounded-lg mx-auto mb-3 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <p className="font-medium">Takvimi Aç</p>
              <p className="text-xs text-muted-foreground mt-1">Dava takviminizi yönetin</p>
            </div>
            
            <div 
              className="text-center p-6 border rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer"
              onClick={() => handleQuickAction('profile')}
            >
              <div className="w-12 h-12 bg-green-500 rounded-lg mx-auto mb-3 flex items-center justify-center">
                <User className="w-6 h-6 text-white" />
              </div>
              <p className="font-medium">Profilini</p>
              <p className="font-medium">Düzenle</p>
              <p className="text-xs text-muted-foreground mt-1">Bilgilerinizi güncelleyin</p>
            </div>
            
            <div 
              className="text-center p-6 border rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer"
              onClick={() => handleQuickAction('fees')}
            >
              <div className="w-12 h-12 bg-orange-500 rounded-lg mx-auto mb-3 flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-white" />
              </div>
              <p className="font-medium">Ücretleri</p>
              <p className="font-medium">Yönet</p>
              <p className="text-xs text-muted-foreground mt-1">Gelir ve hizmet ücretleri</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* New Requests Dialog */}
      <Dialog open={isNewRequestsOpen} onOpenChange={setIsNewRequestsOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Yeni Danışmanlık Talepleri</DialogTitle>
            <DialogDescription>
              Size gelen yeni danışmanlık taleplerini görüntüleyin ve yanıtlayın.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {newRequests.filter(request => request.status === 'new').length === 0 ? (
              <div className="text-center py-8">
                <Plus className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Yeni talep bulunmuyor</p>
              </div>
            ) : (
              newRequests
                .filter(request => request.status === 'new')
                .map((request) => (
                  <div key={request.id} className="border rounded-lg p-4 space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold text-lg">{request.clientName}</h3>
                          <Badge className={`${urgencyColors[request.urgency]} text-white`}>
                            {urgencyLabels[request.urgency]} Öncelik
                          </Badge>
                        </div>
                        
                        <div className="space-y-1 text-sm text-muted-foreground">
                          <div className="flex items-center space-x-2">
                            <Mail className="w-4 h-4" />
                            <span>{request.clientEmail}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Phone className="w-4 h-4" />
                            <span>{request.clientPhone}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <FileText className="w-4 h-4" />
                            <span>{request.serviceType}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Clock className="w-4 h-4" />
                            <span>
                              {format(request.preferredDate, 'dd MMM yyyy', { locale: tr })} - {request.preferredTime}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right text-sm text-muted-foreground">
                        {format(request.createdAt, 'dd MMM HH:mm', { locale: tr })}
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium mb-2">Mesaj:</p>
                      <p className="text-sm bg-secondary p-3 rounded-md">{request.message}</p>
                    </div>
                    
                    <div className="flex space-x-2">
                      <Button
                        onClick={() => handleRequestResponse(request.id, 'accept')}
                        className="bg-green-500 hover:bg-green-600"
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Kabul Et
                      </Button>
                      <Button
                        onClick={() => handleRequestResponse(request.id, 'decline')}
                        variant="outline"
                        className="text-destructive hover:text-destructive"
                      >
                        <XCircle className="w-4 h-4 mr-1" />
                        Reddet
                      </Button>
                      <Button
                        onClick={() => {
                          onTabChange('appointments');
                          setIsNewRequestsOpen(false);
                        }}
                        variant="outline"
                      >
                        Randevuları Gör
                      </Button>
                    </div>
                  </div>
                ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Fee Management Dialog */}
      <Dialog open={isFeeManagementOpen} onOpenChange={setIsFeeManagementOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Ücret Yönetimi</DialogTitle>
            <DialogDescription>
              Hizmet ücretlerinizi ve ödeme bilgilerinizi yönetin.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            <Tabs defaultValue="services" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="services">Hizmet Ücretleri</TabsTrigger>
                <TabsTrigger value="payments">Ödeme Takibi</TabsTrigger>
              </TabsList>
              
              <TabsContent value="services" className="space-y-4">
                <div className="text-center py-8">
                  <CreditCard className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground mb-4">
                    Hizmet ücretlerinizi "Hizmetlerim" sekmesinden yönetebilirsiniz.
                  </p>
                  <Button
                    onClick={() => {
                      onTabChange('services');
                      setIsFeeManagementOpen(false);
                    }}
                    className="bg-primary hover:bg-primary/90"
                  >
                    Hizmetlere Git
                  </Button>
                </div>
              </TabsContent>
              
              <TabsContent value="payments" className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-green-500">₺45,500</p>
                    <p className="text-sm text-muted-foreground">Bu Ay Kazanç</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-yellow-500">₺12,000</p>
                    <p className="text-sm text-muted-foreground">Bekleyen</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-blue-500">₺180,500</p>
                    <p className="text-sm text-muted-foreground">Toplam Kazanç</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-medium">Son Ödemeler</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">Ahmet Yılmaz</p>
                        <p className="text-sm text-muted-foreground">Hukuki Danışmanlık</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-500">₺3,500</p>
                        <p className="text-xs text-muted-foreground">Ödendi</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">Fatma Demir</p>
                        <p className="text-sm text-muted-foreground">İş Hukuku</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-yellow-500">₺4,000</p>
                        <p className="text-xs text-muted-foreground">Bekliyor</p>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default QuickActions;