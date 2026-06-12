import { forwardRef, type ReactNode, useRef } from 'react'
import type { Group } from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

interface InteractiveObjectProps {
  position: [number, number, number]
  scale?: number
  children: ReactNode
}

export const InteractiveObject = forwardRef<Group, InteractiveObjectProps>(
  ({ position, scale = 1, children }, ref) => {
    return (
      <group ref={ref} position={position} scale={scale}>
        {children}
      </group>
    )
  },
)

InteractiveObject.displayName = 'InteractiveObject'

// Global ref for nearest memory (same pattern as PuzzleDoor)
export const nearestMemoryRef = {
  current: null as { onInteract: () => void; label: string } | null,
}

interface MemoryTriggerProps {
  position: [number, number, number]
  onInteract: () => void
  label?: string
}

export function MemoryTrigger({ position, onInteract }: MemoryTriggerProps) {
  const { camera } = useThree()
  const meshRef = useRef<THREE.Mesh>(null)
  const posVec = useRef(new THREE.Vector3(...position))
  const interactedRef = useRef(false)

  useFrame((state, delta) => {
    // Spin the diamond smoothly
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 1.5
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.1
    }

    // Auto-collect proximity check — 1.5 units
    if (!interactedRef.current) {
      const dist = camera.position.distanceTo(posVec.current)
      if (dist < 1.5) {
        interactedRef.current = true
        onInteract()
      }
    }
  })

  // Once collected, hide it
  if (interactedRef.current) return null

  return (
    <group position={position}>
      {/* Big obvious diamond — cheap meshStandardMaterial */}
      <mesh ref={meshRef}>
        <octahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial
          color={'#ffffff'}
          emissive={'#ffda79'}
          emissiveIntensity={1.5}
          roughness={0.1}
          metalness={0.8}
        />
      </mesh>

      {/* Ground glow ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]}>
        <ringGeometry args={[0.2, 0.4, 32]} />
        <meshBasicMaterial
          color="#ffda79"
          transparent
          opacity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}
