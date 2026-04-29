import * as React from "react";

/**
 * Mobil bottom-sheet modallar için aşağı sürükleyerek kapatma.
 * - Sadece touch.
 * - Yatay kaydırmaları yutmaz (eksen kilidi).
 * - Sadece içerik scroll-top=0 iken aktif.
 * - 110px+ veya hız > 0.55 px/ms → onDismiss.
 * - Aksi halde **akıcı spring** ile başa döner.
 * - Aşağı çekildikçe rubber-band (sürtünme).
 *
 * Dönen değerler:
 *   handlers — content elemanına yayılır
 *   translateY — anlık ofset (px)
 *   isDragging — animasyonsuz mod için
 *   isClosing — kapanma animasyonu sırasında true
 */
export function useSwipeToDismiss(onDismiss: () => void, enabled: boolean = true) {
  const [translateY, setTranslateY] = React.useState(0);
  const [isDragging, setIsDragging] = React.useState(false);
  const [isClosing, setIsClosing] = React.useState(false);
  const startY = React.useRef<number | null>(null);
  const startTime = React.useRef<number>(0);
  const lockedAxis = React.useRef<"x" | "y" | null>(null);
  const startX = React.useRef<number>(0);
  const lastY = React.useRef<number>(0);
  const lastT = React.useRef<number>(0);
  const velocity = React.useRef<number>(0);

  const reset = React.useCallback(() => {
    setIsDragging(false);
    setTranslateY(0);
    startY.current = null;
    lockedAxis.current = null;
  }, []);

  const onTouchStart = React.useCallback(
    (e: React.TouchEvent) => {
      if (!enabled || isClosing) return;
      const target = e.currentTarget as HTMLElement;
      if (target.scrollTop > 0) {
        startY.current = null;
        return;
      }
      startY.current = e.touches[0].clientY;
      startX.current = e.touches[0].clientX;
      startTime.current = Date.now();
      lastY.current = startY.current;
      lastT.current = startTime.current;
      velocity.current = 0;
      lockedAxis.current = null;
    },
    [enabled, isClosing],
  );

  const onTouchMove = React.useCallback(
    (e: React.TouchEvent) => {
      if (!enabled || startY.current === null) return;
      const cy = e.touches[0].clientY;
      const cx = e.touches[0].clientX;
      const dy = cy - startY.current;
      const dx = cx - startX.current;

      if (lockedAxis.current === null) {
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
          lockedAxis.current = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
          if (lockedAxis.current === "y") setIsDragging(true);
        }
      }
      if (lockedAxis.current !== "y") return;

      // anlık hız
      const now = Date.now();
      const dt = Math.max(1, now - lastT.current);
      velocity.current = (cy - lastY.current) / dt;
      lastY.current = cy;
      lastT.current = now;

      if (dy <= 0) {
        // yukarı çekildiğinde rubber-band ile direnç
        setTranslateY(dy / 4);
        return;
      }
      // aşağı çekildiğinde hafif rubber-band 200px'den sonra
      const eased = dy <= 200 ? dy : 200 + (dy - 200) * 0.4;
      setTranslateY(eased);
    },
    [enabled],
  );

  const onTouchEnd = React.useCallback(() => {
    if (!enabled || startY.current === null) {
      reset();
      return;
    }
    const v = velocity.current;
    const shouldDismiss = translateY > 110 || v > 0.55;
    if (shouldDismiss) {
      // akıcı kapanma: animation finalize sonra onDismiss
      setIsDragging(false);
      setIsClosing(true);
      // %120vh kadar slide-down
      const winH = typeof window !== "undefined" ? window.innerHeight : 800;
      setTranslateY(winH);
      window.setTimeout(() => {
        onDismiss();
        // close sonrası state radix tarafından remount edilince zaten resetlenir
        setTimeout(() => {
          setIsClosing(false);
          setTranslateY(0);
        }, 50);
      }, 220);
    } else {
      // geri al → spring snapback
      setIsDragging(false);
      setTranslateY(0);
      startY.current = null;
      lockedAxis.current = null;
    }
  }, [enabled, translateY, onDismiss, reset]);

  return {
    translateY,
    isDragging,
    isClosing,
    handlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onTouchCancel: reset,
    },
  };
}
