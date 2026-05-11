// Tarayıcı Web Speech API sarmalayıcısı — Türkçe canlı transkripsiyon.
// Maliyet 0; tamamen tarayıcıda çalışır (Chrome / Edge / Safari).

import { useCallback, useEffect, useRef, useState } from "react";

type RecognitionEvent = {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string; confidence: number };
    length: number;
  }>;
};

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: { error: string; message?: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

function getRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  // @ts-expect-error vendor prefix
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export interface UseSpeechRecognitionOptions {
  lang?: string;
  onFinal: (text: string) => void;
  onInterim?: (text: string) => void;
  onError?: (err: string) => void;
}

export function useSpeechRecognition(opts: UseSpeechRecognitionOptions) {
  const { lang = "tr-TR", onFinal, onInterim, onError } = opts;
  const [isListening, setIsListening] = useState(false);
  const [isSupported] = useState(() => !!getRecognitionCtor());
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const wantRunRef = useRef(false);

  const handleResult = useCallback(
    (e: RecognitionEvent) => {
      let interim = "";
      let finalText = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        const t = res[0].transcript;
        if (res.isFinal) finalText += t + " ";
        else interim += t;
      }
      if (finalText) onFinal(finalText.trim());
      if (interim && onInterim) onInterim(interim.trim());
    },
    [onFinal, onInterim]
  );

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      onError?.("Tarayıcınız ses tanımayı desteklemiyor. Chrome veya Edge kullanın.");
      return;
    }
    if (recRef.current) {
      try { recRef.current.abort(); } catch { /* noop */ }
    }
    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.onresult = handleResult;
    rec.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") return;
      onError?.(e.message || e.error);
    };
    rec.onend = () => {
      // Otomatik yeniden başlat — uzun duruşmalarda Chrome ~60sn sonra durur
      if (wantRunRef.current) {
        try { rec.start(); } catch { /* noop */ }
      } else {
        setIsListening(false);
      }
    };
    rec.onstart = () => setIsListening(true);
    recRef.current = rec;
    wantRunRef.current = true;
    try {
      rec.start();
    } catch (err) {
      onError?.((err as Error).message);
    }
  }, [lang, handleResult, onError]);

  const stop = useCallback(() => {
    wantRunRef.current = false;
    try { recRef.current?.stop(); } catch { /* noop */ }
    setIsListening(false);
  }, []);

  useEffect(() => {
    return () => {
      wantRunRef.current = false;
      try { recRef.current?.abort(); } catch { /* noop */ }
    };
  }, []);

  return { isListening, isSupported, start, stop };
}
