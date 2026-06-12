import { Sparkles } from '@react-three/drei'
import { memo } from 'react'

interface AtmosphericParticlesProps {
  color?: string
  count?: number
  scale?: number
  speed?: number
  size?: number
}

export const AtmosphericParticles = memo(function AtmosphericParticles({
  color = '#ffffff',
  count = 120,
  scale = 12,
  speed = 0.4,
  size = 2,
}: AtmosphericParticlesProps) {
  return (
    <Sparkles
      count={count}
      scale={scale}
      size={size}
      speed={speed}
      color={color}
      opacity={0.3}
      noise={0.1}
    />
  )
})
