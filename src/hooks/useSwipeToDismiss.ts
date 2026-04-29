import * as React from "react";

/**
 * Mobil bottom-sheet modallar için aşağı sürükleyerek kapatma davranışı.
 * - Sadece dokunmatik (touch) ile çalışır → masaüstünde no-op.
 * - Yatay kaydırmaları (sağa/sola) yutmaz, dikey aşağı kaydırmayı yakalar.
 * - 120px'den fazla aşağı çekilirse veya hız > 0.5 px/ms ise onDismiss çağrılır.
 *
 * Kullanım:
 *   const { handlers, translateY } = useSwipeToDismiss(() => setOpen(false));
 *   <div {...handlers} style={{ transform: `translateY(${translateY}px)` }} />
 */
export function useSwipeToDismiss(onDismiss: () => void, enabled: boolean = true) {
  const [translateY, setTranslateY] = React.useState(0);
  const startY = React.useRef<number | null>(null);
  const startTime = React.useRef<number>(0);
  const lockedAxis = React.useRef<"x" | "y" | null>(null);
  const startX = React.useRef<number>(0);

  const reset = React.useCallback(() => {
    setTranslateY(0);
    startY.current = null;
    lockedAxis.current = null;
  }, []);

  const onTouchStart = React.useCallback(
    (e: React.TouchEvent) => {
      if (!enabled) return;
      // Sadece içerik en üstteyse swipe-to-dismiss aktif olsun (scroll çakışmasın)
      const target = e.currentTarget as HTMLElement;
      if (target.scrollTop > 0) {
        startY.current = null;
        return;
      }
      startY.current = e.touches[0].clientY;
      startX.current = e.touches[0].clientX;
      startTime.current = Date.now();
      lockedAxis.current = null;
    },
    [enabled],
  );

  const onTouchMove = React.useCallback(
    (e: React.TouchEvent) => {
      if (!enabled || startY.current === null) return;
      const dy = e.touches[0].clientY - startY.current;
      const dx = e.touches[0].clientX - startX.current;

      // İlk hareketin yönüne göre ekseni kilitle
      if (lockedAxis.current === null) {
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
          lockedAxis.current = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        }
      }
      if (lockedAxis.current !== "y") return;
      if (dy <= 0) {
        setTranslateY(0);
        return;
      }
      // Esnek direnç (rubber-band)
      setTranslateY(dy);
    },
    [enabled],
  );

  const onTouchEnd = React.useCallback(() => {
    if (!enabled || startY.current === null) {
      reset();
      return;
    }
    const elapsed = Math.max(1, Date.now() - startTime.current);
    const velocity = translateY / elapsed; // px/ms
    if (translateY > 120 || velocity > 0.5) {
      onDismiss();
    }
    reset();
  }, [enabled, translateY, onDismiss, reset]);

  return {
    translateY,
    handlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onTouchCancel: reset,
    },
  };
}
