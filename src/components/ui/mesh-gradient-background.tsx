"use client"

import { useState, useEffect } from "react"
import { MeshGradient } from "@paper-design/shaders-react"

interface MeshGradientBackgroundProps {
  children?: React.ReactNode
  className?: string
}

export function MeshGradientBackground({ children, className = "" }: MeshGradientBackgroundProps) {
  const [speed] = useState(0.15)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <div className={`min-h-screen relative overflow-hidden ${className}`}>
      {/* Mesh Gradient Background */}
      {mounted && (
        <div className="fixed inset-0 -z-10">
          <MeshGradient
            className="w-full h-full"
            colors={["#000000", "#0a0a0a", "#1a1a1a", "#262626"]}
            speed={speed}
          />
        </div>
      )}

      {/* Fallback gradient for SSR */}
      <div className="fixed inset-0 -z-20 bg-gradient-to-br from-black via-neutral-950 to-neutral-900" />

      {/* Subtle overlay effects */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: -5 }}>
        {/* Ambient lighting */}
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-neutral-800/10 rounded-full blur-3xl animate-pulse" 
          style={{ animationDuration: '8s' }} 
        />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-neutral-700/5 rounded-full blur-2xl animate-pulse" 
          style={{ animationDuration: '6s', animationDelay: '2s' }} 
        />
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-neutral-600/5 rounded-full blur-xl animate-pulse" 
          style={{ animationDuration: '10s', animationDelay: '4s' }} 
        />
      </div>

      {/* Noise texture overlay */}
      <div className="fixed inset-0 opacity-[0.02] pointer-events-none bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48ZmlsdGVyIGlkPSJub2lzZSI+PGZlVHVyYnVsZW5jZSBiYXNlRnJlcXVlbmN5PSIwLjkiIG51bU9jdGF2ZXM9IjQiIHNlZWQ9IjEiIHN0aXRjaFRpbGVzPSJzdGl0Y2giLz48ZmVDb21wb25lbnRUcmFuc2Zlcj48ZmVGdW5jQSB0eXBlPSJkaXNjcmV0ZSIgdGFibGVWYWx1ZXM9Ii4yIC40IC42IC44IDEiLz48L2ZlQ29tcG9uZW50VHJhbnNmZXI+PC9maWx0ZXI+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbHRlcj0idXJsKCNub2lzZSkiLz48L3N2Zz4=')] bg-repeat" style={{ zIndex: -5 }} />

      {/* Content */}
      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </div>
  )
}

export default MeshGradientBackground
