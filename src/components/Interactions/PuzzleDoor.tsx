import { useEffect, useRef, useState } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useExperienceStore } from '../../store'

interface PuzzleDoorProps {
  id: string
  position: [number, number, number]
  rotation?: [number, number, number]
  scale?: [number, number, number]
  question: string
  type?: 'text' | 'math'
}

// Global ref to track nearest door for E-key interaction
export const nearestDoorRef = {
  current: null as { id: string; question: string; type: 'text' | 'math' } | null
}

export function PuzzleDoor({ id, position, rotation = [0, 0, 0], scale = [3, 4, 0.5], question, type = 'text' }: PuzzleDoorProps) {
  const { camera } = useThree()
  const unlockedDoors = useExperienceStore((state) => state.unlockedDoors)
  const [isNear, setIsNear] = useState(false)
  const doorPos = useRef(new THREE.Vector3(...position))

  const isUnlocked = unlockedDoors.includes(id)

  useFrame(() => {
    if (isUnlocked) return
    const dist = camera.position.distanceTo(doorPos.current)
    const near = dist < 5

    if (near !== isNear) {
      setIsNear(near)
    }

    if (near) {
      nearestDoorRef.current = { id, question, type }
    } else if (nearestDoorRef.current?.id === id) {
      nearestDoorRef.current = null
    }
  })

  useEffect(() => {
    return () => {
      if (nearestDoorRef.current?.id === id) {
        nearestDoorRef.current = null
      }
    }
  }, [id])

  if (isUnlocked) return null

  return (
    <group position={position} rotation={rotation as [number, number, number]}>
      {/* Door mesh */}
      <mesh>
        <boxGeometry args={scale} />
        <meshStandardMaterial
          color={isNear ? '#b8860b' : '#8b4513'}
          roughness={0.7}
          metalness={0.2}
          emissive={isNear ? '#443311' : '#000000'}
        />
      </mesh>

      {/* Door handle */}
      <mesh position={[scale[0] * 0.35, 0, scale[2] / 2 + 0.05]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial color="#ffd700" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  )
}

/**
 * PuzzleInteractHint — renders an "E to unlock" hint in the DOM when near a door.
 * Listens for E-key to open the puzzle.
 */
export function PuzzleInteractHint() {
  const [show, setShow] = useState(false)
  const setActivePuzzle = useExperienceStore((state) => state.setActivePuzzle)
  const unlockedDoors = useExperienceStore((state) => state.unlockedDoors) || []

  useEffect(() => {
    let frame: number

    const tick = () => {
      const doorId = nearestDoorRef.current
      setShow(doorId !== null && !unlockedDoors.includes(doorId.id))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    const onKey = (e: KeyboardEvent) => {
      // Ignore if typing in input fields
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        return
      }
      const doorId = nearestDoorRef.current
      if ((e.key === 'e' || e.key === 'E') && doorId && !unlockedDoors.includes(doorId.id)) {
        e.preventDefault()
        if (document.pointerLockElement) document.exitPointerLock()
        setActivePuzzle(doorId)
      }
    }

    window.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', onKey)
    }
  }, [setActivePuzzle, unlockedDoors])

  if (!show) return null

  return (
    <div className="door-hint-banner">
      <span className="door-hint-key">E</span>
      <span className="door-hint-text">Press to Unlock Door</span>
    </div>
  )
}
