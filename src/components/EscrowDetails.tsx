import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Shield, 
  Lock, 
  CheckCircle, 
  Clock, 
  ArrowRight, 
  HelpCircle,
  Wallet,
  CreditCard,
  User,
  Scale,
  FileText
} from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface EscrowPayment {
  id: string;
  amount: number;
  depositAmount: number;
  remainingAmount: number;
  status: 'pending_deposit' | 'deposit_paid' | 'in_escrow' | 'released' | 'refunded' | 'disputed';
  depositPaidAt?: string;
  releaseDate?: string;
  appointmentDate?: string;
  lawyerName?: string;
  serviceName?: string;
}

interface EscrowDetailsProps {
  payment: EscrowPayment;
  userType: 'client' | 'lawyer';
  showActions?: boolean;
  className?: string;
}

const STATUS_CONFIG = {
  pending_deposit: {
    label: 'Kapora Bekleniyor',
    color: 'bg-yellow-500',
    icon: Clock,
    description: 'Randevuyu onaylamak için kapora ödemesi bekleniyor'
  },
  deposit_paid: {
    label: 'Kapora Ödendi',
    color: 'bg-blue-500',
    icon: CheckCircle,
    description: 'Kapora emanet hesabına alındı, hizmet bekleniyor'
  },
  in_escrow: {
    label: 'Emanette',
    color: 'bg-indigo-500',
    icon: Lock,
    description: 'Ödeme güvenli emanet hesabında bekliyor'
  },
  released: {
    label: 'Serbest Bırakıldı',
    color: 'bg-green-500',
    icon: CheckCircle,
    description: 'Ödeme avukata aktarıldı'
  },
  refunded: {
    label: 'İade Edildi',
    color: 'bg-orange-500',
    icon: ArrowRight,
    description: 'Ödeme müvekkile iade edildi'
  },
  disputed: {
    label: 'İtiraz Var',
    color: 'bg-red-500',
    icon: Scale,
    description: 'Ödeme hakkında itiraz inceleniyor'
  }
};

export const EscrowDetails = ({
  payment,
  userType,
  showActions = true,
  className
}: EscrowDetailsProps) => {
  const statusConfig = STATUS_CONFIG[payment.status];
  const StatusIcon = statusConfig.icon;
  
  const depositPercentage = Math.round((payment.depositAmount / payment.amount) * 100);
  const paidPercentage = payment.status === 'pending_deposit' ? 0 
    : payment.status === 'deposit_paid' ? depositPercentage 
    : 100;

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Güvenli Ödeme (Escrow)
          </CardTitle>
          <Badge className={cn('text-white', statusConfig.color)}>
            <StatusIcon className="h-3 w-3 mr-1" />
            {statusConfig.label}
          </Badge>
        </div>
        <CardDescription>{statusConfig.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Ödeme Özeti */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Toplam Ücret</p>
            <p className="text-lg font-bold">{payment.amount.toLocaleString('tr-TR')} TL</p>
          </div>
          <div className="text-center p-3 bg-blue-500/10 rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Kapora (%{depositPercentage})</p>
            <p className="text-lg font-bold text-blue-600">{payment.depositAmount.toLocaleString('tr-TR')} TL</p>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Kalan</p>
            <p className="text-lg font-bold">{payment.remainingAmount.toLocaleString('tr-TR')} TL</p>
          </div>
        </div>

        {/* İlerleme Çubuğu */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Ödeme İlerlemesi</span>
            <span>%{paidPercentage}</span>
          </div>
          <Progress value={paidPercentage} className="h-2" />
        </div>

        {/* Detay Bilgileri */}
        {(payment.lawyerName || payment.serviceName || payment.appointmentDate) && (
          <div className="grid grid-cols-2 gap-3 text-sm">
            {payment.lawyerName && (
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Avukat:</span>
                <span className="font-medium">{payment.lawyerName}</span>
              </div>
            )}
            {payment.serviceName && (
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Hizmet:</span>
                <span className="font-medium truncate">{payment.serviceName}</span>
              </div>
            )}
            {payment.appointmentDate && (
              <div className="flex items-center gap-2 col-span-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Randevu:</span>
                <span className="font-medium">
                  {format(new Date(payment.appointmentDate), 'dd MMMM yyyy, HH:mm', { locale: tr })}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Escrow Nasıl Çalışır */}
        <EscrowInfoDialog />
      </CardContent>
    </Card>
  );
};

// Escrow Bilgi Dialog'u
export const EscrowInfoDialog = () => (
  <Dialog>
    <DialogTrigger asChild>
      <Button variant="ghost" size="sm" className="w-full text-muted-foreground">
        <HelpCircle className="h-4 w-4 mr-2" />
        Güvenli Ödeme Nasıl Çalışır?
      </Button>
    </DialogTrigger>
    <DialogContent className="max-w-md">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          Güvenli Ödeme (Escrow) Sistemi
        </DialogTitle>
        <DialogDescription>
          Ödemeleriniz her iki tarafın da güvenliği için emanet hesabında tutulur
        </DialogDescription>
      </DialogHeader>
      
      <div className="space-y-4 py-4">
        {/* Adımlar */}
        <div className="space-y-3">
          <EscrowStep
            step={1}
            title="Kapora Ödemesi"
            description="Müvekkil, randevuyu onaylamak için toplam ücretin %20'sini kapora olarak öder"
            icon={<CreditCard className="h-4 w-4" />}
          />
          <EscrowStep
            step={2}
            title="Emanet Hesabı"
            description="Ödeme platform tarafından güvenli emanet hesabında tutulur"
            icon={<Lock className="h-4 w-4" />}
          />
          <EscrowStep
            step={3}
            title="Hizmet Tamamlanır"
            description="Avukat danışmanlık hizmetini sunar, görüşme gerçekleşir"
            icon={<Scale className="h-4 w-4" />}
          />
          <EscrowStep
            step={4}
            title="Ödeme Serbest Bırakılır"
            description="Hizmet tamamlandıktan sonra ödeme avukata aktarılır"
            icon={<CheckCircle className="h-4 w-4" />}
          />
        </div>

        {/* Güvenceler */}
        <div className="bg-muted/50 rounded-lg p-3 space-y-2">
          <h4 className="font-medium text-sm flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            Güvenceleriniz
          </h4>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• Hizmet alınmadan ödeme avukata aktarılmaz</li>
            <li>• İptal durumunda kapora iade edilir (24 saat öncesine kadar)</li>
            <li>• Anlaşmazlık durumunda platform arabuluculuk yapar</li>
            <li>• Tüm işlemler kayıt altındadır</li>
          </ul>
        </div>
      </div>
    </DialogContent>
  </Dialog>
);

// Adım Bileşeni
const EscrowStep = ({ 
  step, 
  title, 
  description, 
  icon 
}: { 
  step: number; 
  title: string; 
  description: string; 
  icon: React.ReactNode;
}) => (
  <div className="flex items-start gap-3">
    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
      {step}
    </div>
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2 font-medium text-sm">
        {icon}
        {title}
      </div>
      <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
    </div>
  </div>
);

// Kompakt Escrow Badge
interface EscrowBadgeProps {
  status: EscrowPayment['status'];
  amount?: number;
  className?: string;
}

export const EscrowBadge = ({ status, amount, className }: EscrowBadgeProps) => {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;
  
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge 
            variant="outline" 
            className={cn('gap-1 cursor-help', className)}
          >
            <Shield className="h-3 w-3 text-primary" />
            <Icon className="h-3 w-3" />
            {amount && <span>{amount.toLocaleString('tr-TR')} TL</span>}
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          <div className="text-center">
            <p className="font-medium">{config.label}</p>
            <p className="text-xs text-muted-foreground">{config.description}</p>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default EscrowDetails;
