import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { PerspectiveCamera, Preload, Environment } from '@react-three/drei'
import { FirstPersonController } from './FirstPersonController'
import { MobileJoystick } from './MobileJoystick'
import { PostProcessingEffects } from '../Effects/PostProcessingEffects'
import { WorldMap } from '../../worlds/WorldMap'

export function ExperienceCanvas() {
  const mobileX = useRef(0)
  const mobileY = useRef(0)
  const [isLocked, setIsLocked] = useState(false)

  const handleMobileMove = (x: number, y: number) => {
    mobileX.current = x
    mobileY.current = y
  }

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768

  const handleClickOverlay = () => {
    const canvas = document.querySelector('.experience-canvas') as HTMLElement
    if (canvas) {
      canvas.requestPointerLock()
    } else {
      document.body.requestPointerLock()
    }
  }

  // Track pointer lock
  useEffect(() => {
    const handleLockChange = () => {
      setIsLocked(!!document.pointerLockElement)
    }
    document.addEventListener('pointerlockchange', handleLockChange)
    return () => document.removeEventListener('pointerlockchange', handleLockChange)
  }, [])

  return (
    <div className="experience-canvas-wrapper">
      <Canvas
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2,
          powerPreference: 'high-performance',
        }}
        camera={{ position: [0, 1.7, 24], fov: 60, near: 0.05, far: 150 }}
        className="experience-canvas"
      >
        <PerspectiveCamera makeDefault position={[0, 1.7, 24]} fov={60} />

        {/* Global cinematic environment */}
        <Environment preset="sunset" blur={1} />
        
        <PostProcessingEffects />

        <FirstPersonController 
          speed={6} 
          mouseSensitivity={0.002} 
          joystickX={mobileX} 
          joystickY={mobileY} 
          spawnPosition={[0, 1.6, 24]}
          bounds={[-50, 50, -50, 50]}
        />
        
        <Suspense fallback={null}>
          <WorldMap />
        </Suspense>

        <Preload all />
      </Canvas>

      {/* Click-to-start overlay — disappears once pointer is locked */}
      {!isLocked && (
        <div
          className="canvas-click-overlay"
          onClick={handleClickOverlay}
          role="button"
          tabIndex={0}
          aria-label="Click to enter the experience"
          onKeyDown={(e) => e.key === 'Enter' && handleClickOverlay()}
        >
          <div className="canvas-click-pulse">
            <span className="canvas-click-icon" aria-hidden="true">⌖</span>
          </div>
          <p className="canvas-click-label">Click to explore</p>
        </div>
      )}

      {isMobile && <MobileJoystick onMove={handleMobileMove} />}
    </div>
  )
}
