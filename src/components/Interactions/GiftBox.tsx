import { useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useExperienceStore } from '../../store'

interface GiftBoxProps {
  position: [number, number, number]
  onUnwrap: () => void
}

export function GiftBox({ position, onUnwrap }: GiftBoxProps) {
  const { camera } = useThree()
  const lidRef = useRef<THREE.Group>(null)
  const posVec = useRef(new THREE.Vector3(...position))
  
  const discoveredAssets = useExperienceStore((state) => state.discoveredAssets)
  const giftOpened = useExperienceStore((state) => state.giftOpened)
  const speechPromptActive = useExperienceStore((state) => state.speechPromptActive)
  const setSpeechPromptActive = useExperienceStore((state) => state.setSpeechPromptActive)

  const [openProgress, setOpenProgress] = useState(0)
  const triggeredUnwrap = useRef(false)

  useFrame((_, delta) => {
    // Distance check to trigger speech prompt (needs 10 main memories)
    if (discoveredAssets.length >= 10 && !giftOpened && !speechPromptActive) {
      const dist = camera.position.distanceTo(posVec.current)
      if (dist < 3.0) {
        setSpeechPromptActive(true)
        if (document.pointerLockElement) {
          try {
            document.exitPointerLock()
          } catch (e) {
            console.warn(e)
          }
        }
      }
    }

    // Animation loop
    if (giftOpened && openProgress < 1) {
      setOpenProgress((prev) => {
        const next = Math.min(1, prev + delta * 0.4)
        if (next >= 1 && !triggeredUnwrap.current) {
          triggeredUnwrap.current = true
          // Give a slight delay before triggering the final screen
          setTimeout(onUnwrap, 1500)
        }
        return next
      })
    }

    if (lidRef.current) {
      // Move lid up and rotate it back
      lidRef.current.position.y = 1.05 + openProgress * 1.5
      lidRef.current.rotation.x = -openProgress * Math.PI * 0.25
    }
  })

  return (
    <group position={position}>
      {/* Box Base */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.5, 1, 1.5]} />
        <meshStandardMaterial color="#8a0f32" roughness={0.6} />
      </mesh>
      
      {/* Golden Ribbon on Base */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.52, 1.02, 0.2]} />
        <meshStandardMaterial color="#ffd700" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.2, 1.02, 1.52]} />
        <meshStandardMaterial color="#ffd700" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Box Lid */}
      <group ref={lidRef} position={[0, 1.05, 0]}>
        <mesh>
          <boxGeometry args={[1.6, 0.2, 1.6]} />
          <meshStandardMaterial color="#8a0f32" roughness={0.6} />
        </mesh>
        {/* Ribbon on Lid */}
        <mesh>
          <boxGeometry args={[1.62, 0.22, 0.2]} />
          <meshStandardMaterial color="#ffd700" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.2, 0.22, 1.62]} />
          <meshStandardMaterial color="#ffd700" metalness={0.8} roughness={0.2} />
        </mesh>
        
        {/* Magic light shining out from inside when opening */}
        {giftOpened && (
          <pointLight color="#ffda79" intensity={openProgress * 2} distance={5} position={[0, -0.5, 0]} />
        )}
      </group>

      {/* Floating particles from inside the box */}
      {giftOpened && (
        <mesh position={[0, 1, 0]}>
          <cylinderGeometry args={[0.5, 0.1, openProgress * 2, 16]} />
          <meshBasicMaterial color="#ffda79" transparent opacity={openProgress * 0.4} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  )
}
