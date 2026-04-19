import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { 
  HelpCircle, 
  Search, 
  MessageSquare, 
  Book, 
  Shield, 
  CreditCard, 
  Calendar,
  FileText,
  Users,
  Scale,
  ExternalLink,
  Send,
  CheckCircle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const FAQ_DATA: FAQItem[] = [
  // Platform Genel
  {
    id: '1',
    category: 'platform',
    question: 'Bu platform nasıl çalışıyor?',
    answer: 'Avukatımdan bir hukuki yazılım ve dijital ofis (SaaS) platformudur. Avukatlar dosya, randevu, takvim, taksit ve müvekkil yönetimini tek bir dijital ofis üzerinden yürütür; müvekkiller ise baro sicilinden doğrulanmış avukatlara ulaşmak için bilgilendirme ve iletişim altyapısını kullanır. Platform avukat–müvekkil arasında aracılık etmez; vekâlet ilişkisi yalnızca taraflar arasında AAÜT çerçevesinde kurulur.'
  },
  {
    id: '2',
    category: 'platform',
    question: 'Platform avukatlık hizmeti veriyor mu?',
    answer: 'Hayır. Platform yalnızca yazılım, güvenli ödeme ve iletişim altyapısı sunar; hukuki görüş üretmez, danışmanlık vermez ve hiçbir avukatın yerine geçmez. Tüm hukuki hizmetler doğrudan ilgili avukat tarafından, kendi mesleki sorumluluğu altında verilir.'
  },
  {
    id: '3',
    category: 'platform',
    question: 'Avukatlar nasıl doğrulanıyor?',
    answer: 'Tüm avukatlar, Türkiye Barolar Birliği ve baro sicil kayıtları üzerinden doğrulanır. Avukatların baro sicil numaraları, mezuniyet bilgileri ve mesleki kimlikleri kontrol edilir. Sadece doğrulanmış avukatlar platformda hizmet verebilir.'
  },
  
  // Güvenlik & Gizlilik
  {
    id: '4',
    category: 'security',
    question: 'Kişisel verilerim nasıl korunuyor?',
    answer: 'Verileriniz 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında korunmaktadır. SSL şifreleme, güvenli veri tabanları ve erişim kontrolü ile verileriniz güvende tutulur. Detaylı bilgi için Gizlilik Politikamızı inceleyebilirsiniz.'
  },
  {
    id: '5',
    category: 'security',
    question: 'Belgelerim gizli kalır mı?',
    answer: 'Evet, platform üzerinden paylaşılan tüm belgeler şifreli olarak saklanır ve yalnızca ilgili avukat ve müvekkil tarafından görüntülenebilir. Üçüncü taraflarla paylaşılmaz.'
  },
  {
    id: '6',
    category: 'security',
    question: 'Escrow (emanet) sistemi nasıl çalışıyor?',
    answer: 'Güvenli ödeme sistemimizde, müvekkil ödemeyi yaptığında tutar emanet hesabına aktarılır. Hizmet tamamlandıktan sonra ödeme avukata serbest bırakılır. Bu sistem dolandırıcılık riskini azaltır ve tarafların haklarını korur.'
  },
  
  // Ödeme
  {
    id: '7',
    category: 'payment',
    question: 'Hangi ödeme yöntemlerini kullanabilirim?',
    answer: 'Kredi kartı, banka kartı ve 3D Secure destekli ödemeler kabul edilmektedir. Tüm ödemeler PCI-DSS uyumlu güvenli altyapı üzerinden gerçekleştirilir.'
  },
  {
    id: '8',
    category: 'payment',
    question: 'Ücretler nasıl belirleniyor?',
    answer: 'Avukatlık ücretleri, 2025-2026 Avukatlık Asgari Ücret Tarifesi (AAÜT) baz alınarak avukatlar tarafından belirlenir. Dava türü, karmaşıklığı ve ek faktörlere göre ücret hesaplanır. Platform şeffaf fiyatlandırma ilkesiyle çalışır.'
  },
  {
    id: '9',
    category: 'payment',
    question: 'İade politikası nedir?',
    answer: 'Hizmet başlamadan önce iptal durumlarında tam iade yapılır. Hizmet başladıktan sonraki iadeler, tamamlanan iş oranına göre değerlendirilir. Detaylar için Mesafeli Satış Sözleşmemizi inceleyebilirsiniz.'
  },
  
  // Randevu
  {
    id: '10',
    category: 'appointment',
    question: 'Nasıl randevu alabilirim?',
    answer: 'Avukat arama sayfasından uygun avukatı bulun, profilinden müsait tarihleri görün ve size uygun bir saat dilimi seçin. Randevu talebi onaylandığında e-posta ve SMS ile bilgilendirilirsiniz.'
  },
  {
    id: '11',
    category: 'appointment',
    question: 'Online görüşme nasıl yapılıyor?',
    answer: 'Randevu saatinde platform üzerindeki "Görüşmeyi Başlat" butonuna tıklayarak tarayıcınızdan güvenli video konferansa katılabilirsiniz. Mobil cihazlardan da erişim mümkündür.'
  },
  {
    id: '12',
    category: 'appointment',
    question: 'Randevumu iptal edebilir miyim?',
    answer: 'Evet, randevu saatinden en az 24 saat önce iptal edebilirsiniz. Bu süre içindeki iptallerde kapora iadesi yapılır. 24 saatten kısa sürede iptal durumlarında kapora iade edilmez.'
  },
  
  // Danışmanlık Talepleri
  {
    id: '13',
    category: 'case',
    question: 'Hukuki danışmanlık talebi nasıl oluşturulur?',
    answer: 'Müvekkil panelinden "Danışmanlık Talebi Oluştur" seçeneğini kullanın. Hukuki sorununuzu, öngördüğünüz bütçeyi (bağlayıcı değildir) ve uzmanlık alanını belirtin. Talebiniz ilgili alandaki avukatlara dosya inceleme amacıyla görüntülenir; nihai vekâlet ücreti ön görüşme sonrasında AAÜT çerçevesinde sizinle avukat arasında serbestçe kararlaştırılır.'
  },
  {
    id: '14',
    category: 'case',
    question: 'Günde kaç danışmanlık talebi oluşturabilirim?',
    answer: 'Her müvekkil günde en fazla 1 adet danışmanlık talebi oluşturabilir. Bu sınırlama, talep kalitesini ve avukatların inceleme süresini korumak içindir.'
  }
];

const CATEGORY_LABELS: Record<string, { label: string; icon: React.ReactNode }> = {
  platform: { label: 'Platform Genel', icon: <HelpCircle className="h-4 w-4" /> },
  security: { label: 'Güvenlik & Gizlilik', icon: <Shield className="h-4 w-4" /> },
  payment: { label: 'Ödeme & Faturalama', icon: <CreditCard className="h-4 w-4" /> },
  appointment: { label: 'Randevu & Görüşme', icon: <Calendar className="h-4 w-4" /> },
  case: { label: 'Danışmanlık Talepleri', icon: <Scale className="h-4 w-4" /> }
};

export const HelpCenter = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [supportDialogOpen, setSupportDialogOpen] = useState(false);
  const [supportSubject, setSupportSubject] = useState('');
  const [supportMessage, setSupportMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const filteredFAQ = FAQ_DATA.filter(item => {
    const matchesSearch = searchQuery === '' || 
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === null || item.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const handleSupportSubmit = async () => {
    if (!supportSubject.trim() || !supportMessage.trim()) {
      toast({
        title: "Hata",
        description: "Lütfen konu ve mesaj alanlarını doldurun.",
        variant: "destructive"
      });
      return;
    }

    setSubmitting(true);
    try {
      // Create notification for admin
      if (user) {
        const { error } = await supabase
          .from('notifications')
          .insert({
            user_id: user.id,
            title: 'Destek Talebi Gönderildi',
            message: `Konu: ${supportSubject}`,
            type: 'support_request'
          });
        
        if (error) throw error;
      }
      
      setSubmitted(true);
      toast({
        title: "Talebiniz Alındı",
        description: "Destek ekibimiz en kısa sürede size dönüş yapacaktır.",
      });
    } catch (error) {
      console.error('Error submitting support request:', error);
      toast({
        title: "Hata",
        description: "Talep gönderilirken bir hata oluştu. Lütfen tekrar deneyin.",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  const resetSupportForm = () => {
    setSupportSubject('');
    setSupportMessage('');
    setSubmitted(false);
    setSupportDialogOpen(false);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="text-center mb-4 sm:mb-6 md:mb-8">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Book className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
          <h2 className="text-xl sm:text-2xl font-bold">Yardım Merkezi</h2>
        </div>
        <p className="text-sm sm:text-base text-muted-foreground">
          Sıkça sorulan sorular ve destek
        </p>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-3 sm:p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Sorunuzu arayın..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 text-sm"
            />
          </div>
        </CardContent>
      </Card>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        <Button
          variant={selectedCategory === null ? "default" : "outline"}
          size="sm"
          onClick={() => setSelectedCategory(null)}
          className="text-xs sm:text-sm h-8 sm:h-9"
        >
          Tümü
        </Button>
        {Object.entries(CATEGORY_LABELS).map(([key, { label, icon }]) => (
          <Button
            key={key}
            variant={selectedCategory === key ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(key)}
            className="gap-1 sm:gap-2 text-xs sm:text-sm h-8 sm:h-9"
          >
            {icon}
            <span className="hidden xs:inline">{label}</span>
          </Button>
        ))}
      </div>

      {/* FAQ Accordion */}
      <Card>
        <CardHeader className="p-3 sm:p-4 md:p-6">
          <CardTitle className="text-base sm:text-lg">Sıkça Sorulan Sorular</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            {filteredFAQ.length} soru bulundu
          </CardDescription>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 md:p-6 pt-0">
          {filteredFAQ.length === 0 ? (
            <div className="text-center py-6 sm:py-8 text-muted-foreground">
              <Search className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 sm:mb-4 opacity-50" />
              <p className="text-sm sm:text-base">Aramanızla eşleşen soru bulunamadı.</p>
            </div>
          ) : (
            <Accordion type="single" collapsible className="w-full">
              {filteredFAQ.map((item) => (
                <AccordionItem key={item.id} value={item.id}>
                  <AccordionTrigger className="text-left text-sm sm:text-base py-3 sm:py-4">
                    <div className="flex flex-col sm:flex-row items-start gap-2 sm:gap-3 pr-4">
                      <Badge variant="secondary" className="shrink-0 text-xs">
                        {CATEGORY_LABELS[item.category]?.label || item.category}
                      </Badge>
                      <span className="text-left">{item.question}</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-xs sm:text-sm pl-0 sm:pl-[90px] pb-4">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </CardContent>
      </Card>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => window.open('/gizlilik-politikasi', '_blank')}>
          <CardContent className="p-3 sm:p-4 flex items-center gap-2 sm:gap-3">
            <div className="p-1.5 sm:p-2 bg-primary/10 rounded-lg shrink-0">
              <Shield className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-sm sm:text-base truncate">Gizlilik Politikası</h4>
              <p className="text-xs sm:text-sm text-muted-foreground truncate">KVKK uyumlu veri koruma</p>
            </div>
            <ExternalLink className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground shrink-0" />
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => window.open('/kullanim-sartlari', '_blank')}>
          <CardContent className="p-3 sm:p-4 flex items-center gap-2 sm:gap-3">
            <div className="p-1.5 sm:p-2 bg-primary/10 rounded-lg shrink-0">
              <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-sm sm:text-base truncate">Kullanım Şartları</h4>
              <p className="text-xs sm:text-sm text-muted-foreground truncate">Platform kullanım kuralları</p>
            </div>
            <ExternalLink className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground shrink-0" />
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => window.open('https://www.resmigazete.gov.tr/eskiler/2025/11/20251104-9-1.pdf', '_blank')}>
          <CardContent className="p-3 sm:p-4 flex items-center gap-2 sm:gap-3">
            <div className="p-1.5 sm:p-2 bg-primary/10 rounded-lg shrink-0">
              <Scale className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-sm sm:text-base truncate">2025-2026 AAÜT</h4>
              <p className="text-xs sm:text-sm text-muted-foreground truncate">Resmi Gazete</p>
            </div>
            <ExternalLink className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground shrink-0" />
          </CardContent>
        </Card>
      </div>

      {/* Support Request */}
      <Card>
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-2 sm:p-3 bg-primary/10 rounded-full shrink-0">
                <MessageSquare className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-sm sm:text-base">Cevabınızı bulamadınız mı?</h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Destek ekibimize ulaşın
                </p>
              </div>
            </div>
            <Dialog open={supportDialogOpen} onOpenChange={setSupportDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full sm:w-auto text-sm" size="sm">
                  <Send className="h-4 w-4 mr-2" />
                  Destek Talebi
                </Button>
              </DialogTrigger>
              <DialogContent>
                {submitted ? (
                  <div className="text-center py-8">
                    <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                    <DialogTitle className="mb-2">Talebiniz Alındı!</DialogTitle>
                    <DialogDescription className="mb-6">
                      Destek ekibimiz en kısa sürede e-posta ile size dönüş yapacaktır.
                    </DialogDescription>
                    <Button onClick={resetSupportForm}>Kapat</Button>
                  </div>
                ) : (
                  <>
                    <DialogHeader>
                      <DialogTitle>Destek Talebi Oluştur</DialogTitle>
                      <DialogDescription>
                        Sorununuzu detaylı şekilde açıklayın, ekibimiz size yardımcı olacaktır.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Konu</label>
                        <Input
                          placeholder="Örn: Randevu problemi"
                          value={supportSubject}
                          onChange={(e) => setSupportSubject(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Mesajınız</label>
                        <Textarea
                          placeholder="Sorununuzu detaylı şekilde açıklayın..."
                          value={supportMessage}
                          onChange={(e) => setSupportMessage(e.target.value)}
                          rows={5}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setSupportDialogOpen(false)}>
                        İptal
                      </Button>
                      <Button onClick={handleSupportSubmit} disabled={submitting}>
                        {submitting ? 'Gönderiliyor...' : 'Gönder'}
                      </Button>
                    </DialogFooter>
                  </>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default HelpCenter;
