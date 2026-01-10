import { useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { useLanguage, LANGUAGES, Language } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

interface LanguageSelectorProps {
  variant?: 'default' | 'compact' | 'icon-only';
  className?: string;
}

export const LanguageSelector = ({ 
  variant = 'default',
  className 
}: LanguageSelectorProps) => {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);

  const currentLanguage = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];

  const handleSelect = (code: Language) => {
    setLanguage(code);
    setOpen(false);
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size={variant === 'icon-only' ? 'icon' : 'sm'}
          className={cn(
            'gap-2 h-9 px-3 font-normal',
            variant === 'icon-only' && 'w-9 p-0',
            className
          )}
        >
          <span className="text-base">{currentLanguage.flag}</span>
          {variant !== 'icon-only' && (
            <>
              <span className={cn(
                'text-sm',
                variant === 'compact' && 'hidden sm:inline'
              )}>
                {currentLanguage.name}
              </span>
              <ChevronDown className="h-3.5 w-3.5 opacity-50" />
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align="end" 
        className="w-40 bg-background border shadow-lg z-50"
      >
        {LANGUAGES.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => handleSelect(lang.code)}
            className={cn(
              'flex items-center gap-2 cursor-pointer',
              language === lang.code && 'bg-accent'
            )}
          >
            <span className="text-base">{lang.flag}</span>
            <span className="flex-1 text-sm">{lang.name}</span>
            {language === lang.code && (
              <Check className="h-4 w-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguageSelector;
