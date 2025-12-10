import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileText, Shield, AlertTriangle, Scale, CheckCircle2 } from "lucide-react";

interface ServiceContractModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept: () => void;
  userType: "client" | "lawyer";
  serviceName?: string;
  lawyerName?: string;
  clientName?: string;
  price?: number;
  isLoading?: boolean;
}

const ServiceContractModal = ({
  isOpen,
  onClose,
  onAccept,
  userType,
  serviceName = "Hukuki Danışmanlık",
  lawyerName = "",
  clientName = "",
  price = 0,
  isLoading = false,
}: ServiceContractModalProps) => {
  const [accepted, setAccepted] = useState(false);

  const handleAccept = () => {
    if (accepted) {
      onAccept();
    }
  };

  const contractText = `
AVUKATIMDAN PLATFORM HİZMET SÖZLEŞMESİ

Sözleşme Tarihi: ${new Date().toLocaleDateString('tr-TR')}
Sözleşme Versiyonu: 1.0

TARAFLAR:

1. HİZMET ALAN (MÜVEKKİL): ${clientName || "[Müvekkil Adı]"}
2. HİZMET VEREN (AVUKAT): ${lawyerName || "[Avukat Adı]"}
3. PLATFORM: Avukatimdan

HİZMET DETAYLARI:
- Hizmet Türü: ${serviceName}
- Hizmet Bedeli: ${price.toLocaleString('tr-TR')} ₺

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MADDE 1 - SÖZLEŞMENİN KONUSU

Bu sözleşme, Avukatimdan platformu üzerinden müvekkil ile avukat arasında gerçekleştirilecek hukuki hizmetin şartlarını düzenler.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MADDE 2 - ÖDEME VE EMANET SİSTEMİ

2.1. Depozito Ödemesi
- Müvekkil, randevu talebinde bulunurken 1.000 ₺ depozito ödemesi yapar.
- Depozito, avukat onayı beklerken emanet hesabında tutulur.
- Avukat talebi onaylarsa, depozito toplam hizmet bedelinden düşülür.
- Avukat talebi reddederse, depozito tam olarak müvekkile iade edilir.

2.2. Kalan Ödeme
- Avukat onayından sonra müvekkil kalan tutarı öder.
- Tüm ödemeler emanet hesabında tutulur.
- Ödeme, avukat zorunlu belgeleri yükleyene kadar avukata aktarılmaz.

2.3. Ödeme Serbest Bırakma Şartları
Avukata ödemenin aktarılması için avukatın aşağıdaki belgeleri yüklemesi ZORUNLUDUR:
  a) Vekâlet Kaydı (UYAP onaylı)
  b) Tensip Tutanağı veya Dava Açma Belgesi
  c) Taraf Bilgileri Sorgusu

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MADDE 3 - MÜVEKKİL HAKLARI VE YÜKÜMLÜLÜKLERİ

3.1. Müvekkil Hakları:
- Avukatla güvenli mesajlaşma ve görüntülü görüşme hakkı
- Dava sürecini takip etme ve belgelere erişim hakkı
- Avukat zorunlu belgeleri yüklemeden ödemenin aktarılmaması güvencesi
- Hizmet alınmaması durumunda tam iade hakkı
- Şikayet ve itiraz hakkı

3.2. Müvekkil Yükümlülükleri:
- Doğru ve eksiksiz bilgi verme
- Belirlenen randevu saatlerine uyma
- Ödeme yükümlülüklerini zamanında yerine getirme
- Avukatın talep ettiği belgeleri temin etme

3.3. Müvekkil İptali Durumunda:
- Avukat onayından ÖNCE iptal: Depozito tam iade
- Avukat onayından SONRA, hizmet başlamadan iptal: Depozito'nun %50'si iade
- Hizmet başladıktan sonra iptal: İade yapılmaz, tamamlanan hizmet bedeli kesilir

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MADDE 4 - AVUKAT HAKLARI VE YÜKÜMLÜLÜKLERİ

4.1. Avukat Hakları:
- Hizmet bedelini alma hakkı (belge yükleme şartıyla)
- Uygun olmayan talepleri reddetme hakkı (aylık 3 ret hakkı)
- Müvekkilden gerekli bilgi ve belgeleri talep etme hakkı

4.2. Avukat Yükümlülükleri:
- Meslek kurallarına ve etik ilkelere uyma
- Müvekkili bilgilendirme ve süreç hakkında güncelleme
- Randevu saatlerine uyma
- Dava açıldıktan sonra zorunlu belgeleri 7 gün içinde yükleme:
  * Vekâlet Kaydı PDF (UYAP QR kodlu)
  * Tensip Tutanağı veya Dava Açma Belgesi
  * Taraf Bilgileri Sorgusu

4.3. Avukat İptali/Reddi Durumunda:
- Onay öncesi ret: Müvekkile depozito tam iade, avukata yaptırım yok
- Onay sonrası, hizmet başlamadan iptal: Müvekkile tam iade
- Hizmet başladıktan sonra iptal: Platform incelemesi, müvekkil lehine tazminat
- Aylık 3'ten fazla ret: Avukat hesabı geçici askıya alınır

4.4. Belge Yüklememe Durumu:
- Avukat 14 gün içinde zorunlu belgeleri yüklemezse:
  * Müvekkile tam iade yapılır
  * Avukat hesabına uyarı verilir
  * Tekrarında hesap askıya alınır

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MADDE 5 - PLATFORM SORUMLULUKLARI

5.1. Avukatimdan Platformu:
- Güvenli ödeme altyapısı sağlar
- Emanet hesap sistemi ile her iki tarafı korur
- Anlaşmazlık durumunda arabuluculuk yapar
- Sahte belge tespitinde hesap kapatma yetkisine sahiptir
- UYAP belgelerinin doğruluğunu kontrol eder

5.2. Platform bu sözleşmenin tarafı değildir, yalnızca aracılık hizmeti sunar.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MADDE 6 - UYUŞMAZLIK ÇÖZÜMÜ

6.1. Taraflar arasında çıkacak uyuşmazlıklarda öncelikle platform arabuluculuğuna başvurulur.
6.2. Çözülemeyen uyuşmazlıklarda İstanbul Mahkemeleri ve İcra Daireleri yetkilidir.
6.3. Bu sözleşme Türk Hukuku'na tabidir.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MADDE 7 - ÖZEL HÜKÜMLER

7.1. Avukat, UYAP sisteminden alınan ve QR kod/barkod içeren resmi belgeleri yüklemekle yükümlüdür.
7.2. Sahte veya manipüle edilmiş belge yüklenmesi durumunda:
  - Avukat hesabı kalıcı olarak kapatılır
  - Müvekkile tam iade yapılır
  - Gerekli yasal işlemler başlatılır
  - Baro bildirimi yapılır

7.3. Her iki taraf da bu sözleşmeyi kabul etmeden hizmet başlatılamaz.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

İşbu sözleşme elektronik ortamda kabul edilmiş olup, ıslak imza aranmaksızın geçerlidir.
`;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <FileText className="h-6 w-6 text-primary" />
            Hizmet Sözleşmesi
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Important notices */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
              <div className="flex items-center gap-2 mb-1">
                <Shield className="h-4 w-4 text-primary" />
                <span className="font-medium text-sm">Emanet Koruması</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Ödemeleriniz belgeler onaylanana kadar güvende tutulur
              </p>
            </div>
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <div className="flex items-center gap-2 mb-1">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                <span className="font-medium text-sm">Zorunlu Belgeler</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Avukat UYAP belgelerini yüklemeden ödeme aktarılmaz
              </p>
            </div>
          </div>

          {/* Contract scroll area */}
          <ScrollArea className="h-[400px] rounded-lg border border-border bg-muted/30 p-4">
            <pre className="whitespace-pre-wrap text-sm text-foreground font-sans leading-relaxed">
              {contractText}
            </pre>
          </ScrollArea>

          {/* User-specific notices */}
          {userType === "client" && (
            <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
              <div className="flex items-center gap-2 mb-1">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="font-medium text-sm">Müvekkil Güvenceleri</span>
              </div>
              <ul className="text-xs text-muted-foreground space-y-1 ml-6 list-disc">
                <li>Avukat belgeleri yüklemeden ödeme aktarılmaz</li>
                <li>Hizmet alınmazsa tam iade garantisi</li>
                <li>Tüm süreç takip edilebilir</li>
              </ul>
            </div>
          )}

          {userType === "lawyer" && (
            <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <div className="flex items-center gap-2 mb-1">
                <Scale className="h-4 w-4 text-blue-500" />
                <span className="font-medium text-sm">Avukat Yükümlülükleri</span>
              </div>
              <ul className="text-xs text-muted-foreground space-y-1 ml-6 list-disc">
                <li>Dava açıldıktan sonra 7 gün içinde zorunlu belgeler yüklenmelidir</li>
                <li>Vekâlet Kaydı, Tensip Tutanağı, Taraf Bilgileri Sorgusu gereklidir</li>
                <li>Belgeler onaylanmadan ödeme hesabınıza aktarılmaz</li>
              </ul>
            </div>
          )}

          {/* Acceptance checkbox */}
          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 border border-border">
            <Checkbox
              id="accept-contract"
              checked={accepted}
              onCheckedChange={(checked) => setAccepted(checked === true)}
              className="mt-0.5"
            />
            <label
              htmlFor="accept-contract"
              className="text-sm cursor-pointer select-none"
            >
              <span className="font-medium">
                Yukarıdaki sözleşmeyi okudum, anladım ve tüm şartları kabul ediyorum.
              </span>
              <span className="block text-xs text-muted-foreground mt-1">
                Bu sözleşmeyi kabul ederek yasal yükümlülüklerinizi onaylamış olursunuz.
              </span>
            </label>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            İptal
          </Button>
          <Button
            onClick={handleAccept}
            disabled={!accepted || isLoading}
            className="min-w-[120px]"
          >
            {isLoading ? "İşleniyor..." : "Sözleşmeyi Kabul Et"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ServiceContractModal;
