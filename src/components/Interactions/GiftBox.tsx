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
  const surpriseRef = useRef<THREE.Group>(null)
  const posVec = useRef(new THREE.Vector3(...position))
  
  const discoveredAssets = useExperienceStore((state) => state.discoveredAssets)
  const giftOpened = useExperienceStore((state) => state.giftOpened)
  const speechPromptActive = useExperienceStore((state) => state.speechPromptActive)
  const setSpeechPromptActive = useExperienceStore((state) => state.setSpeechPromptActive)

  const [openProgress, setOpenProgress] = useState(0)
  const [animationTime, setAnimationTime] = useState(0)
  const triggeredUnwrap = useRef(false)
  const cameraAnimStarted = useRef(false)
  const initialCameraPos = useRef(new THREE.Vector3())
  const initialCameraRot = useRef(new THREE.Euler())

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

    // Animation loop - 7 SECONDS TOTAL!
    if (giftOpened) {
      // Save initial camera position once
      if (!cameraAnimStarted.current) {
        cameraAnimStarted.current = true
        initialCameraPos.current.copy(camera.position)
        initialCameraRot.current.copy(camera.rotation)
      }

      setAnimationTime((prev) => {
        const next = prev + delta
        
        // Trigger finale after 7 seconds
        if (next >= 7.0 && !triggeredUnwrap.current) {
          triggeredUnwrap.current = true
          onUnwrap()
        }
        
        return next
      })

      // Smooth camera focus on gift box
      const targetPos = new THREE.Vector3(position[0] - 2, position[1] + 2, position[2] + 3)
      camera.position.lerp(targetPos, delta * 0.5)
      camera.lookAt(position[0], position[1] + 1, position[2])

      // Smooth opening progress over first 3 seconds
      setOpenProgress((prev) => Math.min(1, prev + delta * 0.35))
    }

    if (lidRef.current) {
      // Move lid up and rotate it back dramatically
      lidRef.current.position.y = 1.05 + openProgress * 2.5
      lidRef.current.rotation.x = -openProgress * Math.PI * 0.4
      lidRef.current.rotation.z = openProgress * Math.PI * 0.1
    }

    if (surpriseRef.current && giftOpened) {
      // Surprise appears from behind after 2 seconds
      const surpriseProgress = Math.max(0, Math.min(1, (animationTime - 2) / 2))
      surpriseRef.current.position.y = -1 + surpriseProgress * 3
      surpriseRef.current.rotation.y = animationTime * 0.5
      surpriseRef.current.scale.setScalar(surpriseProgress * 1.5)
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
          <pointLight color="#ffda79" intensity={openProgress * 3} distance={8} position={[0, -0.5, 0]} />
        )}
      </group>

      {/* Floating particles from inside the box */}
      {giftOpened && (
        <>
          <mesh position={[0, 1, 0]}>
            <cylinderGeometry args={[0.5, 0.1, openProgress * 3, 16]} />
            <meshBasicMaterial color="#ffda79" transparent opacity={openProgress * 0.5} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
          </mesh>
          
          {/* Sparkle particles */}
          {Array.from({ length: 10 }).map((_, i) => {
            const angle = (i / 10) * Math.PI * 2
            const radius = 0.8 + Math.sin(animationTime * 2 + i) * 0.3
            const height = 1 + openProgress * 2 + Math.sin(animationTime * 3 + i) * 0.5
            return (
              <mesh 
                key={i} 
                position={[
                  Math.cos(angle) * radius, 
                  height, 
                  Math.sin(angle) * radius
                ]}
              >
                <sphereGeometry args={[0.05, 8, 8]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={openProgress * 0.8} />
              </mesh>
            )
          })}
        </>
      )}

      {/* SURPRISE GIFT FROM BEHIND! */}
      {giftOpened && animationTime > 2 && (
        <group ref={surpriseRef} position={[0, -1, -2]}>
          {/* Glowing heart that rises from behind */}
          <mesh>
            <sphereGeometry args={[0.5, 32, 32]} />
            <meshStandardMaterial color="#ff1493" emissive="#ff69b4" emissiveIntensity={1.5} />
          </mesh>
          
          {/* Text: "For You, Maa! 💖" */}
          <mesh position={[0, 1, 0]}>
            <boxGeometry args={[2, 0.5, 0.1]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffd700" emissiveIntensity={0.8} />
          </mesh>
          
          {/* Light from surprise */}
          <pointLight color="#ff69b4" intensity={2} distance={10} />
        </group>
      )}
    </group>
  )
}
