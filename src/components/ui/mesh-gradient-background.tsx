'use client';

/**
 * MeshGradientBackground
 *
 * NOTE: Editorial tema kararı gereği tüm panel arka planları sade beyaz olacak.
 * Eski Three.js / shader / gradient katmanları kaldırıldı; bileşen API'si korunarak
 * sadece `bg-background` (beyaz) bir wrapper'a indirgendi. Bu sayede tüm sayfalardaki
 * <MeshGradientBackground> kullanımları kırılmadan beyaz arka plana geçer.
 */

interface MeshGradientBackgroundProps {
  children?: React.ReactNode;
  className?: string;
}

export function MeshGradientBackground({ children, className = "" }: MeshGradientBackgroundProps) {
  return (
    <div className={`relative min-h-screen w-full bg-background text-foreground ${className}`}>
      {children}
    </div>
  );
}

export default MeshGradientBackground;
