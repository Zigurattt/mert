'use client';
import { SlidingNumber } from '@/components/ui/sliding-number';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Clock } from 'lucide-react';

// Timezone offsets for countries (relative to UTC)
const COUNTRY_TIMEZONES: Record<string, { offset: number; label: string }> = {
  tr: { offset: 3, label: 'TR' },
  en: { offset: 0, label: 'UK' },
  de: { offset: 1, label: 'DE' },
  fr: { offset: 1, label: 'FR' },
  ar: { offset: 3, label: 'SA' },
  ru: { offset: 3, label: 'RU' },
  es: { offset: 1, label: 'ES' },
  it: { offset: 1, label: 'IT' },
  zh: { offset: 8, label: 'CN' },
  ja: { offset: 9, label: 'JP' },
  ko: { offset: 9, label: 'KR' },
  nl: { offset: 1, label: 'NL' },
  pt: { offset: 0, label: 'PT' },
  el: { offset: 2, label: 'GR' },
  bg: { offset: 2, label: 'BG' },
  ro: { offset: 2, label: 'RO' },
  uk: { offset: 2, label: 'UA' },
  fa: { offset: 3.5, label: 'IR' },
  az: { offset: 4, label: 'AZ' },
};

export function HeaderClock() {
  const { language } = useLanguage();
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);

  const timezone = COUNTRY_TIMEZONES[language] || COUNTRY_TIMEZONES.tr;

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const utc = now.getTime() + now.getTimezoneOffset() * 60000;
      const localTime = new Date(utc + timezone.offset * 3600000);
      
      setHours(localTime.getHours());
      setMinutes(localTime.getMinutes());
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [timezone.offset]);

  return (
    <div className="inline-flex items-center gap-1 text-xs font-medium text-foreground tabular-nums whitespace-nowrap">
      <Clock className="h-3 w-3 text-muted-foreground" />
      <span className="text-[10px] text-muted-foreground">{timezone.label}</span>
      <SlidingNumber value={hours} padStart />
      <span className="opacity-70">:</span>
      <SlidingNumber value={minutes} padStart />
    </div>
  );
}
