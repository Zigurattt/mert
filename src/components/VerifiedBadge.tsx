import { BadgeCheck, Shield, ShieldCheck } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface VerifiedBadgeProps {
  type: 'identity' | 'bar' | 'premium';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

const BADGE_CONFIG = {
  identity: {
    icon: ShieldCheck,
    label: 'Kimlik Doğrulandı',
    description: 'Avukatın kimlik bilgileri doğrulanmıştır',
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/20'
  },
  bar: {
    icon: BadgeCheck,
    label: 'Baro Sicil Onaylı',
    description: 'Türkiye Barolar Birliği sicil kaydı doğrulanmıştır',
    color: 'text-green-600',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/20'
  },
  premium: {
    icon: Shield,
    label: 'Güvenilir Profil',
    description: 'Tüm doğrulama süreçlerini tamamlamış avukat',
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/20'
  }
};

const SIZE_CONFIG = {
  sm: {
    iconSize: 'h-3.5 w-3.5',
    badgePadding: 'px-1.5 py-0.5',
    fontSize: 'text-xs'
  },
  md: {
    iconSize: 'h-4 w-4',
    badgePadding: 'px-2 py-1',
    fontSize: 'text-sm'
  },
  lg: {
    iconSize: 'h-5 w-5',
    badgePadding: 'px-2.5 py-1.5',
    fontSize: 'text-base'
  }
};

export const VerifiedBadge = ({ 
  type, 
  size = 'md', 
  showLabel = false,
  className 
}: VerifiedBadgeProps) => {
  const config = BADGE_CONFIG[type];
  const sizeConfig = SIZE_CONFIG[size];
  const Icon = config.icon;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge 
            variant="outline" 
            className={cn(
              'gap-1 cursor-help transition-all hover:scale-105',
              config.bgColor,
              config.borderColor,
              sizeConfig.badgePadding,
              sizeConfig.fontSize,
              className
            )}
          >
            <Icon className={cn(sizeConfig.iconSize, config.color)} />
            {showLabel && (
              <span className={config.color}>{config.label}</span>
            )}
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          <div className="text-center max-w-xs">
            <p className="font-medium">{config.label}</p>
            <p className="text-xs text-muted-foreground mt-1">{config.description}</p>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

// Doğrulanmış avukat rozetleri listesi
// NOT: TBB Reklam Yasağı (Madde 7/e) uyumu — "premium / öne çıkan" gibi
// hiyerarşi yaratabilecek rozetler bilinçli olarak listeden çıkarılmıştır.
// Yalnızca objektif statü doğrulamaları (kimlik, baro sicili) gösterilir.
interface VerificationBadgesProps {
  isIdentityVerified?: boolean;
  isBarVerified?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showLabels?: boolean;
  className?: string;
}

export const VerificationBadges = ({
  isIdentityVerified = false,
  isBarVerified = false,
  size = 'sm',
  showLabels = false,
  className
}: VerificationBadgesProps) => {
  const badges = [
    { show: isBarVerified, type: 'bar' as const },
    { show: isIdentityVerified, type: 'identity' as const }
  ].filter(b => b.show);

  if (badges.length === 0) return null;

  return (
    <div className={cn('flex flex-wrap gap-1', className)}>
      {badges.map(({ type }) => (
        <VerifiedBadge 
          key={type} 
          type={type} 
          size={size}
          showLabel={showLabels}
        />
      ))}
    </div>
  );
};

export default VerifiedBadge;
