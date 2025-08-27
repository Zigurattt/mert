"use client"
import { useEffect, useRef, useState } from "react"
import { MeshGradient, PulsingBorder } from "@paper-design/shaders-react"

interface LegalShaderBackgroundProps {
  children?: React.ReactNode;
  className?: string;
}

export default function LegalShaderBackground({ children, className = "" }: LegalShaderBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isActive, setIsActive] = useState(false)

  useEffect(() => {
    const handleMouseEnter = () => setIsActive(true)
    const handleMouseLeave = () => setIsActive(false)

    const container = containerRef.current
    if (container) {
      container.addEventListener("mouseenter", handleMouseEnter)
      container.addEventListener("mouseleave", handleMouseLeave)
    }

    return () => {
      if (container) {
        container.removeEventListener("mouseenter", handleMouseEnter)
        container.removeEventListener("mouseleave", handleMouseLeave)
      }
    }
  }, [])

  return (
    <div ref={containerRef} className={`min-h-screen bg-legal-dark relative overflow-hidden ${className}`}>
      <svg className="absolute inset-0 w-0 h-0">
        <defs>
          <filter id="legal-glass-effect" x="-50%" y="-50%" width="200%" height="200%">
            <feTurbulence baseFrequency="0.003" numOctaves="1" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="0.2" />
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0.95
                      0 1 0 0 0.7
                      0 0 1 0 0.2
                      0 0 0 0.95 0"
              result="tint"
            />
          </filter>
          <filter id="legal-gooey-filter" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 15 -7"
              result="gooey"
            />
            <feComposite in="SourceGraphic" in2="gooey" operator="atop" />
          </filter>
          <linearGradient id="legal-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F9B233" />
            <stop offset="30%" stopColor="#0080FF" />
            <stop offset="70%" stopColor="#F9B233" />
            <stop offset="100%" stopColor="#0080FF" />
          </linearGradient>
          <linearGradient id="justice-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#222222" />
            <stop offset="25%" stopColor="#F9B233" />
            <stop offset="50%" stopColor="#0080FF" />
            <stop offset="75%" stopColor="#F9B233" />
            <stop offset="100%" stopColor="#222222" />
          </linearGradient>
          <filter id="legal-text-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      {/* Legal Professional Gradient Background */}
      <MeshGradient
        className="absolute inset-0 w-full h-full"
        colors={["#222222", "#F9B233", "#0080FF", "#333333", "#FFD700"]}
        speed={0.2}
      />
      
      {/* Secondary Legal Overlay */}
      <MeshGradient
        className="absolute inset-0 w-full h-full opacity-40"
        colors={["#222222", "#F9B233", "#0080FF", "#ffffff"]}
        speed={0.15}
      />

      {/* Content */}
      <div className="relative z-10 w-full h-full">
        {children}
      </div>

      {/* Justice Scale Floating Animation */}
      <div className="absolute top-1/4 right-1/4 z-5 opacity-10">
        <div className="relative w-32 h-32 flex items-center justify-center">
          <PulsingBorder
            colors={["#F9B233", "#0080FF", "#FFD700", "#F9B233"]}
            colorBack="#00000000"
            speed={1.0}
            roundness={1}
            thickness={0.08}
            softness={0.3}
            intensity={3}
            spotSize={0.12}
            pulse={0.08}
            smoke={0.3}
            smokeSize={3}
            scale={0.7}
            rotation={0}
            frame={9161408.251009725}
            style={{
              width: "80px",
              height: "80px",
              borderRadius: "50%",
            }}
          />
        </div>
      </div>

      {/* Legal Gavel Animation - Bottom Left */}
      <div className="absolute bottom-1/4 left-1/4 z-5 opacity-10">
        <div className="relative w-24 h-24 flex items-center justify-center">
          <PulsingBorder
            colors={["#0080FF", "#F9B233", "#0080FF", "#FFD700"]}
            colorBack="#00000000"
            speed={1.2}
            roundness={0.3}
            thickness={0.06}
            softness={0.4}
            intensity={2}
            spotSize={0.1}
            pulse={0.06}
            smoke={0.2}
            smokeSize={2}
            scale={0.6}
            rotation={45}
            frame={9161408.251009725}
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "20%",
            }}
          />
        </div>
      </div>
    </div>
  )
}