import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Shield, FileText, ExternalLink, Info, CheckCircle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ConsentItem {
  id: string;
  title: string;
  description: string;
  required: boolean;
  checked: boolean;
}

interface KVKKConsentProps {
  onAccept: (consents: Record<string, boolean>) => void;
  onDecline?: () => void;
  variant?: 'full' | 'compact' | 'banner';
  showDescription?: boolean;
}

export const KVKKConsent = ({
  onAccept,
  onDecline,
  variant = 'full',
  showDescription = true
}: KVKKConsentProps) => {
  const [consents, setConsents] = useState<ConsentItem[]>([
    {
      id: 'kvkk_general',
      title: 'Kişisel Verilerin İşlenmesi',
      description: 'Kişisel verilerinizin 6698 sayılı KVKK kapsamında işlenmesine onay veriyorum.',
      required: true,
      checked: false
    },
    {
      id: 'kvkk_transfer',
      title: 'Veri Aktarımı',
      description: 'Kişisel verilerimin avukatlar ve hizmet sağlayıcılarla paylaşılmasına onay veriyorum.',
      required: true,
      checked: false
    },
    {
      id: 'marketing',
      title: 'Pazarlama İletişimi',
      description: 'Platform hakkında bilgilendirme e-postaları almak istiyorum.',
      required: false,
      checked: false
    },
    {
      id: 'terms',
      title: 'Kullanım Koşulları',
      description: 'Kullanım koşullarını ve mesafeli satış sözleşmesini okudum, kabul ediyorum.',
      required: true,
      checked: false
    }
  ]);

  const [dialogOpen, setDialogOpen] = useState(false);

  const updateConsent = (id: string, checked: boolean) => {
    setConsents(prev => prev.map(c => 
      c.id === id ? { ...c, checked } : c
    ));
  };

  const allRequiredAccepted = consents
    .filter(c => c.required)
    .every(c => c.checked);

  const handleAccept = () => {
    if (!allRequiredAccepted) return;
    
    const consentMap: Record<string, boolean> = {};
    consents.forEach(c => {
      consentMap[c.id] = c.checked;
    });
    onAccept(consentMap);
  };

  const acceptAll = () => {
    setConsents(prev => prev.map(c => ({ ...c, checked: true })));
  };

  if (variant === 'banner') {
    return (
      <Alert className="border-primary/20 bg-primary/5">
        <Shield className="h-4 w-4" />
        <AlertTitle>Kişisel Verileriniz Korunuyor</AlertTitle>
        <AlertDescription className="flex flex-col sm:flex-row sm:items-center gap-2 mt-2">
          <span className="text-sm">
            Bu platform KVKK kapsamında kişisel verilerinizi korur.
          </span>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="link" size="sm" className="p-0 h-auto">
                Detaylı Bilgi <ExternalLink className="h-3 w-3 ml-1" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  KVKK Aydınlatma Metni
                </DialogTitle>
                <DialogDescription>
                  6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında bilgilendirme
                </DialogDescription>
              </DialogHeader>
              <ScrollArea className="max-h-[60vh]">
                <div className="space-y-4 pr-4">
                  <KVKKInfoContent />
                </div>
              </ScrollArea>
              <DialogFooter>
                <Button variant="outline" onClick={() => window.open('/gizlilik-politikasi', '_blank')}>
                  <FileText className="h-4 w-4 mr-2" />
                  Tam Metin
                </Button>
                <Button onClick={() => setDialogOpen(false)}>Anladım</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </AlertDescription>
      </Alert>
    );
  }

  if (variant === 'compact') {
    return (
      <div className="space-y-3">
        {consents.filter(c => c.required).map(consent => (
          <div key={consent.id} className="flex items-start gap-2">
            <Checkbox
              id={consent.id}
              checked={consent.checked}
              onCheckedChange={(checked) => updateConsent(consent.id, !!checked)}
            />
            <div className="grid gap-0.5 leading-none">
              <Label
                htmlFor={consent.id}
                className="text-sm font-medium cursor-pointer flex items-center gap-1"
              >
                {consent.title}
                {consent.required && <span className="text-destructive">*</span>}
              </Label>
              {showDescription && (
                <p className="text-xs text-muted-foreground">{consent.description}</p>
              )}
            </div>
          </div>
        ))}
        
        <div className="flex items-center gap-2 pt-2">
          <Button 
            onClick={handleAccept} 
            disabled={!allRequiredAccepted}
            size="sm"
          >
            Kabul Et
          </Button>
          <Button 
            variant="link" 
            size="sm"
            onClick={() => window.open('/gizlilik-politikasi', '_blank')}
          >
            KVKK Metni
          </Button>
        </div>
      </div>
    );
  }

  // Full variant
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          Kişisel Verilerin Korunması
        </CardTitle>
        <CardDescription>
          6698 sayılı KVKK kapsamında onaylarınız
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Info Alert */}
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-sm">
            Platformumuzu kullanabilmeniz için zorunlu (*) onayları vermeniz gerekmektedir.
            Kişisel verileriniz güvenle saklanır ve 3. taraflarla paylaşılmaz.
          </AlertDescription>
        </Alert>

        {/* Consent Items */}
        <div className="space-y-3">
          {consents.map(consent => (
            <div 
              key={consent.id} 
              className={cn(
                "flex items-start gap-3 p-3 rounded-lg border transition-colors",
                consent.checked 
                  ? "bg-primary/5 border-primary/20" 
                  : "bg-muted/30"
              )}
            >
              <Checkbox
                id={consent.id}
                checked={consent.checked}
                onCheckedChange={(checked) => updateConsent(consent.id, !!checked)}
                className="mt-0.5"
              />
              <div className="flex-1">
                <Label
                  htmlFor={consent.id}
                  className="text-sm font-medium cursor-pointer flex items-center gap-2"
                >
                  {consent.title}
                  {consent.required ? (
                    <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
                      Zorunlu
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                      İsteğe Bağlı
                    </Badge>
                  )}
                </Label>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {consent.description}
                </p>
              </div>
              {consent.checked && (
                <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
              )}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <Button 
            onClick={handleAccept} 
            disabled={!allRequiredAccepted}
            className="flex-1 sm:flex-none"
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Onayla ve Devam Et
          </Button>
          <Button 
            variant="outline"
            onClick={acceptAll}
          >
            Tümünü Kabul Et
          </Button>
          {onDecline && (
            <Button 
              variant="ghost"
              onClick={onDecline}
            >
              Reddet
            </Button>
          )}
        </div>

        {/* Legal Links */}
        <div className="flex flex-wrap gap-3 pt-2 text-xs text-muted-foreground">
          <Button 
            variant="link" 
            size="sm" 
            className="h-auto p-0 text-xs"
            onClick={() => window.open('/gizlilik-politikasi', '_blank')}
          >
            <FileText className="h-3 w-3 mr-1" />
            Gizlilik Politikası
          </Button>
          <Button 
            variant="link" 
            size="sm" 
            className="h-auto p-0 text-xs"
            onClick={() => window.open('/kullanim-sartlari', '_blank')}
          >
            <FileText className="h-3 w-3 mr-1" />
            Kullanım Şartları
          </Button>
          <Button 
            variant="link" 
            size="sm" 
            className="h-auto p-0 text-xs"
            onClick={() => window.open('/mesafeli-satis-sozlesmesi', '_blank')}
          >
            <FileText className="h-3 w-3 mr-1" />
            Mesafeli Satış Sözleşmesi
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// KVKK Bilgi İçeriği
const KVKKInfoContent = () => (
  <div className="space-y-4 text-sm">
    <section>
      <h4 className="font-semibold mb-2">1. Veri Sorumlusu</h4>
      <p className="text-muted-foreground">
        6698 sayılı Kişisel Verilerin Korunması Kanunu uyarınca, kişisel verileriniz 
        veri sorumlusu sıfatıyla platform tarafından işlenmektedir.
      </p>
    </section>

    <section>
      <h4 className="font-semibold mb-2">2. İşlenen Kişisel Veriler</h4>
      <ul className="list-disc pl-5 text-muted-foreground space-y-1">
        <li>Kimlik bilgileri (ad, soyad, T.C. kimlik numarası)</li>
        <li>İletişim bilgileri (e-posta, telefon, adres)</li>
        <li>Hukuki işlem bilgileri (dava detayları, belgeler)</li>
        <li>Finansal bilgiler (ödeme kayıtları)</li>
      </ul>
    </section>

    <section>
      <h4 className="font-semibold mb-2">3. İşleme Amaçları</h4>
      <ul className="list-disc pl-5 text-muted-foreground space-y-1">
        <li>Avukatlık hizmetlerinin sunulması</li>
        <li>Randevu ve iletişim yönetimi</li>
        <li>Ödeme işlemlerinin gerçekleştirilmesi</li>
        <li>Yasal yükümlülüklerin yerine getirilmesi</li>
      </ul>
    </section>

    <section>
      <h4 className="font-semibold mb-2">4. Haklarınız</h4>
      <ul className="list-disc pl-5 text-muted-foreground space-y-1">
        <li>Verilerinizin işlenip işlenmediğini öğrenme</li>
        <li>Verilere erişim ve düzeltme talep etme</li>
        <li>İşlemenin durdurulmasını isteme</li>
        <li>Verilerin silinmesini talep etme</li>
        <li>Şikayette bulunma hakkı</li>
      </ul>
    </section>

    <section>
      <h4 className="font-semibold mb-2">5. Veri Güvenliği</h4>
      <p className="text-muted-foreground">
        Kişisel verileriniz, SSL şifreleme, güvenli veri tabanları ve erişim kontrolü
        ile korunmaktadır. Verilerinize yalnızca yetkili personel erişebilir.
      </p>
    </section>
  </div>
);

export default KVKKConsent;
