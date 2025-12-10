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
Sözleşme Versiyonu: 2.0

TARAFLAR:

1. HİZMET ALAN (MÜVEKKİL): ${clientName || "[Müvekkil Adı]"}
2. HİZMET VEREN (AVUKAT): ${lawyerName || "[Avukat Adı]"}
3. PLATFORM: Avukatimdan

HİZMET DETAYLARI:
- Hizmet Türü: ${serviceName}
- Hizmet Bedeli: ${price.toLocaleString('tr-TR')} ₺
- Depozito Tutarı: 1.000 ₺

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MADDE 1 - SÖZLEŞMENİN KONUSU VE KAPSAMI

1.1. Bu sözleşme, Avukatimdan platformu üzerinden müvekkil ile avukat arasında gerçekleştirilecek hukuki hizmetin tüm aşamalarını, ödeme koşullarını, tarafların hak ve yükümlülüklerini, iptal/cayma şartlarını ve olası tüm senaryoları düzenler.

1.2. İşbu sözleşme, her iki tarafın elektronik onayı ile yürürlüğe girer ve hizmetin tamamlanmasına veya iptaline kadar geçerlidir.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MADDE 2 - HİZMET İŞ AKIŞI VE AŞAMALARI

2.1. AŞAMA 1: DEPOZİTO ÖDEMESİ
- Müvekkil, hizmet talebinde bulunurken 1.000 ₺ depozito öder.
- Depozito, avukat yanıtı beklenirken emanet hesabında tutulur.
- Avukatın yanıt süresi: 48 saat

2.2. AŞAMA 2: AVUKAT YANITI
a) KABUL DURUMU:
   - Dava hizmeti için: Süreç kalan ödeme aşamasına geçer
   - Danışmanlık için: Hizmet doğrudan aktifleşir
   
b) RET DURUMU:
   - Depozito tam olarak müvekkile iade edilir
   - Avukatın aylık ret hakkından 1 düşülür (max 3/ay)
   - Müvekkil başka avukata başvurabilir

2.3. AŞAMA 3: KALAN ÖDEME (Sadece Dava Hizmeti)
- Avukat kabul ettikten sonra müvekkil kalan tutarı öder
- Ödeme süresi: 72 saat
- Süre dolduğunda: Otomatik iptal, depozito %50 ceza kesilir

2.4. AŞAMA 4: BELGE YÜKLEME (Sadece Dava Hizmeti)
- Avukat 5 gün (120 saat) içinde zorunlu belgeleri yükler:
  * Vekâlet Kaydı (UYAP QR kodlu)
  * Tensip Tutanağı veya Dava Açma Belgesi
  * Taraf Bilgileri Sorgusu
- Süre dolduğunda: Otomatik iptal, müvekkile tam iade

2.5. AŞAMA 5: ADMİN ONAYI
- Platform yönetimi belgeleri 72 saat içinde doğrular
- Onay: Ödeme avukata aktarılır, hizmet tamamlanır
- Red: Avukata 48 saat düzeltme süresi verilir

2.6. AŞAMA 6: BELGE DÜZELTME (Gerekirse)
- Avukat 48 saat içinde belgeleri düzeltir
- Maksimum 3 düzeltme hakkı
- 3. redden sonra: Müvekkile tam iade, avukata uyarı

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MADDE 3 - İPTAL VE CAYMA ŞARTLARI

3.1. MÜVEKKİL TARAFINDAN İPTAL:

a) Avukat yanıtından ÖNCE (Aşama 1):
   - İade: Depozitonun %100'ü
   - Ceza: Yok

b) Avukat kabul ettikten sonra, kalan ödeme yapılmadan (Aşama 2-3):
   - İade: Depozitonun %50'si (500 ₺)
   - Ceza: Depozitonun %50'si (500 ₺)
   - Sebep: Avukatın zaman kaybı tazminatı

c) Kalan ödeme yapıldıktan sonra, belgeler yüklenmeden (Aşama 4):
   - İade: Toplam ödemenin %70'i
   - Ceza: Toplam ödemenin %30'u
   - Sebep: Avukatın hazırlık masrafları

d) Belgeler yüklendikten sonra (Aşama 5-6):
   - İade: Yok
   - Sebep: Hizmet fiilen başlamış sayılır

3.2. AVUKAT TARAFINDAN İPTAL:

a) Kabul etmeden önce (Aşama 1-2):
   - Müvekkile: Depozitonun %100 iadesi
   - Avukata: Ret hakkından 1 düşüm
   - 3 ret sonrası: Geçici hesap askıya alma

b) Kabul ettikten sonra, kalan ödeme alınmadan:
   - Müvekkile: Depozitonun %100 iadesi
   - Avukata: Uyarı + performans notu

c) Kalan ödeme alındıktan sonra, belgeler yüklenmeden:
   - Müvekkile: Toplam ödemenin %100 iadesi
   - Avukata: Ciddi uyarı + geçici askıya alma

d) Belgeler yüklendikten sonra:
   - Müvekkile: Toplam ödemenin %100 iadesi
   - Avukata: Kalıcı performans notu + değerlendirme

3.3. SİSTEM TARAFINDAN OTOMATİK İPTAL:

a) Avukat 48 saat içinde yanıt vermezse:
   - Müvekkile: Depozitonun %100 iadesi
   - Avukata: Otomatik ret sayılır

b) Müvekkil 72 saat içinde kalan ödemeyi yapmazsa:
   - Müvekkile: Depozitonun %50 iadesi
   - Avukata: Bildirim gönderilir

c) Avukat 5 gün içinde belge yüklemezse:
   - Müvekkile: Toplam ödemenin %100 iadesi
   - Avukata: Ciddi uyarı

d) Avukat belge düzeltme süresini aşarsa:
   - Müvekkile: Toplam ödemenin %100 iadesi
   - Avukata: Performans değerlendirmesi

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MADDE 4 - MÜVEKKİL HAK VE YÜKÜMLÜLÜKLERİ

4.1. MÜVEKKİL HAKLARI:
- Her aşamada iş akışı durumunu görüntüleme
- Süre uyarıları ve bildirimler alma
- Emanet sistemi ile ödeme güvencesi
- Belgeler onaylanmadan ödeme aktarılmaması güvencesi
- Hizmet alınmazsa iade hakkı
- Platform üzerinden şikayet ve itiraz hakkı
- Avukatla güvenli mesajlaşma ve video görüşme
- Dava sürecini takip ve belgelere erişim

4.2. MÜVEKKİL YÜKÜMLÜLÜKLERİ:
- Doğru ve eksiksiz bilgi verme
- Belirlenen sürelerde ödeme yapma
- Randevu saatlerine uyma
- Avukatın talep ettiği belgeleri temin etme
- Platform kurallarına uyma

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MADDE 5 - AVUKAT HAK VE YÜKÜMLÜLÜKLERİ

5.1. AVUKAT HAKLARI:
- Uygun olmayan talepleri reddetme (aylık 3 hak)
- Hizmet bedelini alma (belge onayı şartıyla)
- Müvekkilden gerekli bilgi/belge talep etme
- Platform desteği alma

5.2. AVUKAT YÜKÜMLÜLÜKLERİ:
- Meslek kuralları ve etik ilkelere uyma
- 48 saat içinde talebe yanıt verme
- Kabul sonrası hizmeti yerine getirme
- 5 gün içinde zorunlu belgeleri yükleme:
  * Vekâlet Kaydı PDF (UYAP QR kodlu)
  * Tensip Tutanağı veya Dava Açma Belgesi
  * Taraf Bilgileri Sorgusu
- Müvekkili süreç hakkında bilgilendirme
- Randevu saatlerine uyma

5.3. BELGE YÜKLEME KURALLARI:
- Belgeler UYAP sisteminden alınmış olmalı
- QR kod veya barkod içermeli
- PDF formatında olmalı
- Okunabilir ve net olmalı
- Sahte/manipüle edilmiş belge yasaktır

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MADDE 6 - PLATFORM SORUMLULUKLARI VE YETKİLERİ

6.1. PLATFORM SORUMLULUKLARI:
- Güvenli ödeme altyapısı sağlama
- Emanet hesap sistemi ile tarafları koruma
- Otomatik süre takibi ve bildirimleri
- Anlaşmazlıklarda arabuluculuk
- UYAP belgelerinin doğrulama kontrolü
- 7/24 teknik destek

6.2. PLATFORM YETKİLERİ:
- Sahte belge tespitinde hesap kapatma
- Kurallara uymayanları askıya alma
- Anlaşmazlıklarda nihai karar verme
- Şüpheli işlemleri durdurma
- Gerektiğinde yasal bildirim yapma

6.3. SORUMLULUK SINIRI:
- Platform yalnızca aracılık hizmeti sunar
- Avukat-müvekkil ilişkisinin tarafı değildir
- Hukuki danışmanlık sorumluluğu avukattadır
- Teknik altyapı hatalarından sorumludur

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MADDE 7 - SÜRELİ İŞLEMLER VE BİLDİRİMLER

7.1. SÜRELİ İŞLEMLER:
- Avukat yanıt süresi: 48 saat
- Müvekkil kalan ödeme süresi: 72 saat
- Avukat belge yükleme süresi: 5 gün (120 saat)
- Admin onay süresi: 72 saat
- Belge düzeltme süresi: 48 saat

7.2. UYARI BİLDİRİMLERİ:
- Süre dolmadan 24 saat önce: E-posta uyarısı
- Süre dolmadan 6 saat önce: SMS uyarısı
- Süre dolduğunda: Otomatik işlem + bildirim

7.3. SÜRE HESAPLAMA:
- Tüm süreler saat bazında hesaplanır
- Hafta sonları dahil süre işler
- Resmi tatiller dahil süre işler
- Sistem saati esas alınır (Europe/Istanbul)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MADDE 8 - ANLAŞMAZLIK VE UYUŞMAZLIK ÇÖZÜMÜ

8.1. İLK AŞAMA - PLATFORM ARABULUCULUĞU:
- Şikayet oluşturma: Platform üzerinden
- İnceleme süresi: 5 iş günü
- Karar bildirimi: Taraflara yazılı
- İtiraz süresi: 3 iş günü

8.2. İKİNCİ AŞAMA - TÜKETİCİ HAKEMLİĞİ:
- Platform kararına itiraz halinde
- Tüketici hakem heyetine başvuru hakkı
- Yasal sürelere tabidir

8.3. SON AŞAMA - YARGI YOLU:
- İstanbul Mahkemeleri yetkilidir
- Türk Hukuku uygulanır

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MADDE 9 - CEZALAR VE YAPTIRIMLAR

9.1. AVUKAT İÇİN:
- 3+ aylık ret: Geçici askıya alma (30 gün)
- Süre aşımları: Performans puanı düşürme
- Sahte belge: Kalıcı hesap kapatma + Baro bildirimi
- Hizmet aksaması: Müşteri değerlendirmeleri

9.2. MÜVEKKİL İÇİN:
- Süre aşımı: Depozito cezası
- Kötüye kullanım: Hesap askıya alma
- Sahte bilgi: Hesap kapatma

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MADDE 10 - GİZLİLİK VE VERİ KORUMA

10.1. Tarafların birbirine paylaştığı tüm bilgiler gizlidir.
10.2. Platform, KVKK kapsamında verileri korur.
10.3. Belgeler güvenli sunucularda saklanır.
10.4. Üçüncü taraflarla paylaşım: Sadece yasal zorunluluk halinde.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MADDE 11 - DEĞİŞİKLİK VE GÜNCELLEMELER

11.1. Platform, sözleşme şartlarını güncelleme hakkını saklı tutar.
11.2. Değişiklikler, yeni işlemler için geçerlidir.
11.3. Mevcut işlemler, başlangıç tarihindeki şartlara tabidir.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MADDE 12 - YÜRÜRLÜK

12.1. İşbu sözleşme, her iki tarafın elektronik onayı ile yürürlüğe girer.
12.2. Elektronik onay, ıslak imza yerine geçerlidir.
12.3. Sözleşme, hizmetin tamamlanması veya iptaline kadar geçerlidir.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

EK-1: İPTAL VE İADE TABLOSU

| Aşama                  | Müvekkil İptali     | Avukat İptali       |
|------------------------|---------------------|---------------------|
| Depozito sonrası       | %100 iade           | %100 iade           |
| Avukat kabulü sonrası  | %50 iade            | %100 iade           |
| Kalan ödeme sonrası    | %70 iade            | %100 iade           |
| Belge yükleme sonrası  | %0 iade             | %100 iade           |

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

İşbu sözleşme 12 madde ve 1 ekten oluşmakta olup, elektronik ortamda kabul edilmiştir.
`;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <FileText className="h-6 w-6 text-primary" />
            Hizmet Sözleşmesi (v2.0)
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Important notices */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
              <div className="flex items-center gap-2 mb-1">
                <Shield className="h-4 w-4 text-primary" />
                <span className="font-medium text-sm">Emanet Koruması</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Ödemeler belgeler onaylanana kadar güvende
              </p>
            </div>
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <div className="flex items-center gap-2 mb-1">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                <span className="font-medium text-sm">Süreli İşlemler</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Her aşamada belirlenen sürelere uyulmalı
              </p>
            </div>
            <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <div className="flex items-center gap-2 mb-1">
                <Scale className="h-4 w-4 text-blue-500" />
                <span className="font-medium text-sm">Adil Sistem</span>
              </div>
              <p className="text-xs text-muted-foreground">
                İptal şartları her iki taraf için belirli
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
                <li>Her aşamada iş akışını takip edebilirsiniz</li>
                <li>Süre dolmadan uyarı bildirimleri alırsınız</li>
                <li>Hizmet alınmazsa koşullara göre iade garantisi</li>
              </ul>
            </div>
          )}

          {userType === "lawyer" && (
            <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <div className="flex items-center gap-2 mb-1">
                <Scale className="h-4 w-4 text-blue-500" />
                <span className="font-medium text-sm">Avukat Sorumlulukları</span>
              </div>
              <ul className="text-xs text-muted-foreground space-y-1 ml-6 list-disc">
                <li>48 saat içinde taleplere yanıt verilmelidir</li>
                <li>Kabul sonrası 5 gün içinde belgeler yüklenmelidir</li>
                <li>UYAP onaylı, QR kodlu belgeler gereklidir</li>
                <li>Aylık maksimum 3 ret hakkınız vardır</li>
                <li>Süre aşımlarında otomatik iptal ve performans etkisi</li>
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
                Yukarıdaki sözleşmeyi okudum, anladım ve tüm şartları (iptal koşulları, süreler, yaptırımlar dahil) kabul ediyorum.
              </span>
              <span className="block text-xs text-muted-foreground mt-1">
                Bu sözleşmeyi kabul ederek yasal yükümlülüklerinizi ve olası ceza/iade koşullarını onaylamış olursunuz.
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
