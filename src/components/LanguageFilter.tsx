import { useState } from 'react';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Globe, Check, X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

// TBB Yönetmeliği Madde 7(d): "bildikleri yabancı dil" paylaşılabilir
export const SUPPORTED_LANGUAGES = [
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
  { code: 'en', name: 'İngilizce', flag: '🇬🇧' },
  { code: 'de', name: 'Almanca', flag: '🇩🇪' },
  { code: 'fr', name: 'Fransızca', flag: '🇫🇷' },
  { code: 'ar', name: 'Arapça', flag: '🇸🇦' },
  { code: 'ru', name: 'Rusça', flag: '🇷🇺' },
  { code: 'es', name: 'İspanyolca', flag: '🇪🇸' },
  { code: 'it', name: 'İtalyanca', flag: '🇮🇹' },
  { code: 'zh', name: 'Çince', flag: '🇨🇳' },
  { code: 'ja', name: 'Japonca', flag: '🇯🇵' },
  { code: 'ko', name: 'Korece', flag: '🇰🇷' },
  { code: 'nl', name: 'Hollandaca', flag: '🇳🇱' },
  { code: 'pt', name: 'Portekizce', flag: '🇵🇹' },
  { code: 'el', name: 'Yunanca', flag: '🇬🇷' },
  { code: 'bg', name: 'Bulgarca', flag: '🇧🇬' },
  { code: 'ro', name: 'Romence', flag: '🇷🇴' },
  { code: 'uk', name: 'Ukraynaca', flag: '🇺🇦' },
  { code: 'fa', name: 'Farsça', flag: '🇮🇷' },
  { code: 'ku', name: 'Kürtçe', flag: '🏳️' },
  { code: 'az', name: 'Azerice', flag: '🇦🇿' }
];

interface LanguageFilterProps {
  selectedLanguages: string[];
  onLanguagesChange: (languages: string[]) => void;
  className?: string;
  variant?: 'default' | 'compact';
}

export const LanguageFilter = ({
  selectedLanguages,
  onLanguagesChange,
  className,
  variant = 'default'
}: LanguageFilterProps) => {
  const [open, setOpen] = useState(false);

  const toggleLanguage = (code: string) => {
    if (selectedLanguages.includes(code)) {
      onLanguagesChange(selectedLanguages.filter(l => l !== code));
    } else {
      onLanguagesChange([...selectedLanguages, code]);
    }
  };

  const clearAll = () => {
    onLanguagesChange([]);
  };

  const getLanguageName = (code: string) => {
    return SUPPORTED_LANGUAGES.find(l => l.code === code)?.name || code;
  };

  const getLanguageFlag = (code: string) => {
    return SUPPORTED_LANGUAGES.find(l => l.code === code)?.flag || '🏳️';
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn(
              'justify-between',
              variant === 'compact' ? 'h-9' : 'h-10'
            )}
          >
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <span>
                {selectedLanguages.length === 0 
                  ? 'Dil seçin' 
                  : `${selectedLanguages.length} dil seçildi`}
              </span>
            </div>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-0" align="start">
          <div className="p-2 border-b flex items-center justify-between">
            <span className="text-sm font-medium">Yabancı Dil Filtresi</span>
            {selectedLanguages.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAll}
                className="h-6 text-xs"
              >
                Temizle
              </Button>
            )}
          </div>
          <div className="max-h-64 overflow-y-auto p-2 space-y-1">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <div
                key={lang.code}
                className={cn(
                  'flex items-center gap-2 p-2 rounded-md cursor-pointer hover:bg-muted transition-colors',
                  selectedLanguages.includes(lang.code) && 'bg-primary/5'
                )}
                onClick={() => toggleLanguage(lang.code)}
              >
                <Checkbox
                  checked={selectedLanguages.includes(lang.code)}
                  onCheckedChange={() => toggleLanguage(lang.code)}
                  className="pointer-events-none"
                />
                <span className="text-lg">{lang.flag}</span>
                <span className="text-sm flex-1">{lang.name}</span>
                {selectedLanguages.includes(lang.code) && (
                  <Check className="h-4 w-4 text-primary" />
                )}
              </div>
            ))}
          </div>
        </PopoverContent>
      </Popover>

      {/* Seçili dilleri göster */}
      {selectedLanguages.length > 0 && variant === 'default' && (
        <div className="flex flex-wrap gap-1">
          {selectedLanguages.map(code => (
            <Badge
              key={code}
              variant="secondary"
              className="gap-1 pr-1 cursor-pointer hover:bg-destructive/10"
              onClick={() => toggleLanguage(code)}
            >
              <span>{getLanguageFlag(code)}</span>
              <span>{getLanguageName(code)}</span>
              <X className="h-3 w-3 ml-1" />
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
};

// Avukat profil kartında dil gösterimi
interface LawyerLanguagesProps {
  languages: string[];
  maxShow?: number;
  className?: string;
}

export const LawyerLanguages = ({ 
  languages, 
  maxShow = 3,
  className 
}: LawyerLanguagesProps) => {
  if (!languages || languages.length === 0) return null;

  const shownLanguages = languages.slice(0, maxShow);
  const remainingCount = languages.length - maxShow;

  return (
    <div className={cn('flex items-center gap-1 flex-wrap', className)}>
      <Globe className="h-3.5 w-3.5 text-muted-foreground" />
      {shownLanguages.map(code => {
        const lang = SUPPORTED_LANGUAGES.find(l => l.code === code);
        return (
          <Badge key={code} variant="outline" className="text-xs py-0 gap-1">
            <span>{lang?.flag || '🏳️'}</span>
            <span>{lang?.name || code}</span>
          </Badge>
        );
      })}
      {remainingCount > 0 && (
        <Badge variant="outline" className="text-xs py-0">
          +{remainingCount}
        </Badge>
      )}
    </div>
  );
};

export default LanguageFilter;
