"use client"

import { MeshGradient } from "@paper-design/shaders-react"

interface MeshGradientBackgroundProps {
  children?: React.ReactNode
  className?: string
}

export function MeshGradientBackground({ children, className = "" }: MeshGradientBackgroundProps) {
  return (
    <div className={`relative min-h-screen w-full overflow-hidden bg-black ${className}`}>
      {/* MeshGradient Background */}
      <MeshGradient
        className="!fixed inset-0 w-full h-full -z-10"
        colors={["#000000", "#1a1a1a", "#333333", "#4a4a4a"]}
        speed={0.3}
      />
      
      {/* Subtle overlay for better text readability */}
      <div className="fixed inset-0 -z-10 bg-gradient-to-b from-black/20 via-transparent to-black/40 pointer-events-none" />
      
      {/* Ambient lighting effects */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute top-1/4 left-1/3 w-32 h-32 bg-gray-600/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/3 right-1/4 w-24 h-24 bg-white/3 rounded-full blur-2xl animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 right-1/3 w-20 h-20 bg-gray-500/5 rounded-full blur-xl animate-pulse" style={{ animationDelay: "0.5s" }} />
      </div>
      
      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  )
}

export default MeshGradientBackground
