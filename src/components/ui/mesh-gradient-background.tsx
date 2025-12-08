"use client"

import { useState, useEffect, useRef } from "react"

interface MeshGradientBackgroundProps {
  children?: React.ReactNode
  className?: string
}

export function MeshGradientBackground({ children, className = "" }: MeshGradientBackgroundProps) {
  const [mounted, setMounted] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    let time = 0

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    resize()
    window.addEventListener('resize', resize)

    const colors = [
      { r: 0, g: 0, b: 0 },
      { r: 10, g: 10, b: 10 },
      { r: 26, g: 26, b: 26 },
      { r: 38, g: 38, b: 38 },
    ]

    const blobs = [
      { x: 0.3, y: 0.3, vx: 0.0003, vy: 0.0002, radius: 0.4, colorIndex: 0 },
      { x: 0.7, y: 0.4, vx: -0.0002, vy: 0.0003, radius: 0.35, colorIndex: 1 },
      { x: 0.5, y: 0.7, vx: 0.0002, vy: -0.0002, radius: 0.45, colorIndex: 2 },
      { x: 0.2, y: 0.6, vx: 0.0001, vy: 0.0001, radius: 0.3, colorIndex: 3 },
      { x: 0.8, y: 0.8, vx: -0.0001, vy: -0.0002, radius: 0.35, colorIndex: 1 },
    ]

    const animate = () => {
      time += 1

      // Update blob positions with smooth motion
      blobs.forEach((blob) => {
        blob.x += blob.vx + Math.sin(time * 0.001) * 0.0001
        blob.y += blob.vy + Math.cos(time * 0.001) * 0.0001

        // Bounce at edges
        if (blob.x < 0 || blob.x > 1) blob.vx *= -1
        if (blob.y < 0 || blob.y > 1) blob.vy *= -1

        // Keep within bounds
        blob.x = Math.max(0, Math.min(1, blob.x))
        blob.y = Math.max(0, Math.min(1, blob.y))
      })

      // Clear canvas with base color
      ctx.fillStyle = '#000000'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Draw gradient blobs
      blobs.forEach((blob) => {
        const x = blob.x * canvas.width
        const y = blob.y * canvas.height
        const radius = blob.radius * Math.min(canvas.width, canvas.height)
        const color = colors[blob.colorIndex]

        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
        gradient.addColorStop(0, `rgba(${color.r + 20}, ${color.g + 20}, ${color.b + 20}, 0.8)`)
        gradient.addColorStop(0.5, `rgba(${color.r + 10}, ${color.g + 10}, ${color.b + 10}, 0.4)`)
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')

        ctx.fillStyle = gradient
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      })

      // Add subtle noise effect
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const data = imageData.data
      for (let i = 0; i < data.length; i += 4) {
        const noise = (Math.random() - 0.5) * 5
        data[i] = Math.max(0, Math.min(255, data[i] + noise))
        data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise))
        data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise))
      }
      ctx.putImageData(imageData, 0, 0)

      animationId = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animationId)
    }
  }, [mounted])

  return (
    <div className={`min-h-screen relative ${className}`}>
      {/* Animated Canvas Background */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full"
        style={{ zIndex: 0 }}
      />

      {/* Fallback gradient */}
      {!mounted && (
        <div className="fixed inset-0 bg-gradient-to-br from-black via-neutral-950 to-neutral-900" style={{ zIndex: 0 }} />
      )}

      {/* Animated overlay effects */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 1 }}>
        {/* Floating orbs */}
        <div 
          className="absolute w-[500px] h-[500px] bg-neutral-800/20 rounded-full blur-[100px]"
          style={{
            top: '10%',
            left: '20%',
            animation: 'float1 20s ease-in-out infinite',
          }}
        />
        <div 
          className="absolute w-[400px] h-[400px] bg-neutral-700/15 rounded-full blur-[80px]"
          style={{
            bottom: '20%',
            right: '15%',
            animation: 'float2 15s ease-in-out infinite',
          }}
        />
        <div 
          className="absolute w-[300px] h-[300px] bg-neutral-600/10 rounded-full blur-[60px]"
          style={{
            top: '50%',
            left: '60%',
            animation: 'float3 18s ease-in-out infinite',
          }}
        />
      </div>

      {/* Subtle grid pattern */}
      <div 
        className="fixed inset-0 opacity-[0.03] pointer-events-none"
        style={{ 
          zIndex: 1,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
        }}
      />

      {/* Content */}
      <div className="relative w-full min-h-screen" style={{ zIndex: 2 }}>
        {children}
      </div>

      {/* CSS Keyframe animations */}
      <style>{`
        @keyframes float1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(50px, 30px) scale(1.1); }
          50% { transform: translate(-30px, 60px) scale(0.9); }
          75% { transform: translate(40px, -20px) scale(1.05); }
        }
        @keyframes float2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(-40px, -30px) scale(0.95); }
          50% { transform: translate(60px, 20px) scale(1.1); }
          75% { transform: translate(-20px, 50px) scale(1); }
        }
        @keyframes float3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -40px) scale(1.05); }
          66% { transform: translate(-50px, 30px) scale(0.95); }
        }
      `}</style>
    </div>
  )
}

export default MeshGradientBackground
