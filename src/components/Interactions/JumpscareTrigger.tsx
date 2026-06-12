import { useRef, useState } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface JumpscareTriggerProps {
  position: [number, number, number]
  radius?: number
  onTrigger?: () => void
}

export function JumpscareTrigger({ position, radius = 3, onTrigger }: JumpscareTriggerProps) {
  const { camera } = useThree()
  const [triggered, setTriggered] = useState(false)
  const triggerBox = useRef<THREE.Vector3>(new THREE.Vector3(...position))

  useFrame(() => {
    if (triggered) return
    
    // Check distance between camera and trigger box
    const dist = camera.position.distanceTo(triggerBox.current)
    if (dist < radius) {
      setTriggered(true)
      onTrigger?.()
      
      // Dispatch a custom event for the DOM overlay to catch
      window.dispatchEvent(new CustomEvent('jumpscare-triggered'))
    }
  })

  return null
}
