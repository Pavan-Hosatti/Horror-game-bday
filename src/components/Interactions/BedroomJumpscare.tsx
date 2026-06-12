import { useRef, useState } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface BedroomJumpscareProps {
  position: [number, number, number]
  radius?: number
  scareType: 'face' | 'crawl' | 'ghost' // Different types of scares
}

export function BedroomJumpscare({ position, radius = 2.5, scareType }: BedroomJumpscareProps) {
  const { camera } = useThree()
  const [triggered, setTriggered] = useState(false)
  const triggerBox = useRef<THREE.Vector3>(new THREE.Vector3(...position))

  useFrame(() => {
    if (triggered) return
    
    const dist = camera.position.distanceTo(triggerBox.current)
    if (dist < radius) {
      setTriggered(true)
      // Dispatch bedroom-specific jumpscare with type
      window.dispatchEvent(new CustomEvent('bedroom-jumpscare-triggered', { 
        detail: { scareType } 
      }))
    }
  })

  return null
}
