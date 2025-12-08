"use client"

import { NeuralNetworkBackground } from "./neural-network-background"

interface MeshGradientBackgroundProps {
  children?: React.ReactNode
  className?: string
}

export function MeshGradientBackground({ children, className = "" }: MeshGradientBackgroundProps) {
  return (
    <NeuralNetworkBackground className={className}>
      {children}
    </NeuralNetworkBackground>
  )
}

export default MeshGradientBackground
