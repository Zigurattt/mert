'use client';

import { useRef, useEffect } from 'react';

interface MeshGradientBackgroundProps {
  children?: React.ReactNode;
  className?: string;
}

export function MeshGradientBackground({ children, className = "" }: MeshGradientBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    let animationId: number;
    let time = 0;
    
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    resize();
    window.addEventListener('resize', resize);
    
    const animate = () => {
      time += 0.005;
      
      const width = canvas.width;
      const height = canvas.height;
      
      // Create neural network-like pattern
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);
      
      // Draw animated gradient blobs
      const drawBlob = (x: number, y: number, radius: number, intensity: number) => {
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, `rgba(255, 255, 255, ${0.08 * intensity})`);
        gradient.addColorStop(0.5, `rgba(128, 128, 128, ${0.04 * intensity})`);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
      };
      
      // Animated positions
      const centerX = width / 2;
      const centerY = height / 2;
      
      drawBlob(
        centerX + Math.sin(time * 0.7) * width * 0.3,
        centerY + Math.cos(time * 0.5) * height * 0.3,
        Math.min(width, height) * 0.6,
        0.8 + Math.sin(time) * 0.2
      );
      
      drawBlob(
        centerX + Math.cos(time * 0.5) * width * 0.25,
        centerY + Math.sin(time * 0.8) * height * 0.25,
        Math.min(width, height) * 0.5,
        0.6 + Math.cos(time * 1.2) * 0.2
      );
      
      drawBlob(
        centerX + Math.sin(time * 0.9) * width * 0.2,
        centerY + Math.cos(time * 0.6) * height * 0.35,
        Math.min(width, height) * 0.4,
        0.5 + Math.sin(time * 0.8) * 0.15
      );
      
      // Add subtle noise texture
      const imageData = ctx.getImageData(0, 0, width, height);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        const noise = (Math.random() - 0.5) * 8;
        data[i] = Math.max(0, Math.min(255, data[i] + noise));
        data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
        data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
      }
      ctx.putImageData(imageData, 0, 0);
      
      animationId = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div className={`relative min-h-screen w-full overflow-hidden ${className}`}>
      {/* Animated Canvas Background */}
      <canvas 
        ref={canvasRef}
        className="fixed inset-0 -z-10 w-full h-full"
        aria-hidden
      />
      
      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}

export default MeshGradientBackground;
