import { useEffect, useRef } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import { Vector3, Euler, MathUtils } from 'three'
import { useExperienceStore } from '../../store'
import { triggerFootstepSound } from '../../managers/AudioManager'

interface FirstPersonControllerProps {
  speed?: number
  mouseSensitivity?: number
  joystickX?: React.MutableRefObject<number>
  joystickY?: React.MutableRefObject<number>
  spawnPosition?: [number, number, number]
  bounds?: [number, number, number, number]
}

export function FirstPersonController({
  speed = 6,
  mouseSensitivity = 0.002,
  joystickX,
  joystickY,
  spawnPosition = [0, 1.6, 20],
  bounds = [-50, 50, -50, 50],
}: FirstPersonControllerProps) {
  const { camera } = useThree()

  const keys = useRef({ forward: false, backward: false, left: false, right: false })
  const euler = useRef(new Euler(0, 0, 0, 'YXZ'))
  const velocity = useRef(new Vector3())
  const direction = useRef(new Vector3())
  const frontVector = useRef(new Vector3())
  const sideVector = useRef(new Vector3())
  const lastTouch = useRef<{ x: number; y: number } | null>(null)
  const clockRef = useRef(0)
  const footstepTimer = useRef(0)

  // Spawn
  useEffect(() => {
    camera.position.set(spawnPosition[0], spawnPosition[1], spawnPosition[2])
    euler.current.set(0, 0, 0)
    camera.quaternion.setFromEuler(euler.current)
  }, []) // eslint-disable-line

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        keys.current = { forward: false, backward: false, left: false, right: false }
        return
      }
      const k = e.key.toLowerCase()
      if (k === 'w' || k === 'arrowup') keys.current.forward = true
      if (k === 's' || k === 'arrowdown') keys.current.backward = true
      if (k === 'a' || k === 'arrowleft') keys.current.left = true
      if (k === 'd' || k === 'arrowright') keys.current.right = true
    }
    const handleKeyUp = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        return
      }
      const k = e.key.toLowerCase()
      if (k === 'w' || k === 'arrowup') keys.current.forward = false
      if (k === 's' || k === 'arrowdown') keys.current.backward = false
      if (k === 'a' || k === 'arrowleft') keys.current.left = false
      if (k === 'd' || k === 'arrowright') keys.current.right = false
    }

    // ── MOUSE LOOK ──
    const handleMouseMove = (e: MouseEvent) => {
      if (!document.pointerLockElement) return
      euler.current.setFromQuaternion(camera.quaternion)
      euler.current.y -= e.movementX * mouseSensitivity
      euler.current.x -= e.movementY * mouseSensitivity
      euler.current.x = MathUtils.clamp(euler.current.x, -Math.PI / 2.2, Math.PI / 2.2)
      camera.quaternion.setFromEuler(euler.current)
    }

    // ── TOUCH LOOK ──
    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.changedTouches[0]
      if (touch.clientX < window.innerWidth * 0.4) return
      lastTouch.current = { x: touch.clientX, y: touch.clientY }
    }
    const handleTouchMove = (e: TouchEvent) => {
      if (!lastTouch.current) return
      const touch = e.changedTouches[0]
      if (touch.clientX < window.innerWidth * 0.4) return

      const dx = touch.clientX - lastTouch.current.x
      const dy = touch.clientY - lastTouch.current.y
      lastTouch.current = { x: touch.clientX, y: touch.clientY }

      euler.current.setFromQuaternion(camera.quaternion)
      euler.current.y -= dx * mouseSensitivity * 3
      euler.current.x -= dy * mouseSensitivity * 3
      euler.current.x = MathUtils.clamp(euler.current.x, -Math.PI / 2.2, Math.PI / 2.2)
      camera.quaternion.setFromEuler(euler.current)
    }
    const handleTouchEnd = () => { lastTouch.current = null }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('keyup', handleKeyUp)
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('touchstart', handleTouchStart, { passive: true })
    document.addEventListener('touchmove', handleTouchMove, { passive: true })
    document.addEventListener('touchend', handleTouchEnd)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('keyup', handleKeyUp)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('touchstart', handleTouchStart)
      document.removeEventListener('touchmove', handleTouchMove)
      document.removeEventListener('touchend', handleTouchEnd)
    }
  }, [camera, mouseSensitivity])

  useFrame((_, delta) => {
    clockRef.current += delta

    const joyX = joystickX?.current ?? 0
    const joyY = joystickY?.current ?? 0

    const forward = (keys.current.backward ? 1 : 0) - (keys.current.forward ? 1 : 0) + joyY
    const strafe = (keys.current.left ? 1 : 0) - (keys.current.right ? 1 : 0) - joyX

    frontVector.current.set(0, 0, forward)
    sideVector.current.set(strafe, 0, 0)

    direction.current
      .subVectors(frontVector.current, sideVector.current)
      .normalize()
      .multiplyScalar(speed * delta)
      .applyEuler(new Euler(0, euler.current.y, 0))

    velocity.current.lerp(direction.current, 0.18)

    // Calculate intended next position
    const nextX = camera.position.x + velocity.current.x
    const nextZ = camera.position.z + velocity.current.z

    // Collision system
    const storeState = useExperienceStore.getState()
    const unlocked = storeState.unlockedDoors

    const walls: number[][] = [
      // Front wall (z=10) — two segments with gap for door
      [-10, -1.5, 9.5, 10.5], [1.5, 10, 9.5, 10.5],
      // Back wall (z=-10)
      [-10, -1.5, -10.5, -9.5], [1.5, 10, -10.5, -9.5],
      // Left/Right exterior walls
      [-10.5, -9.5, -10, 10], [9.5, 10.5, -10, 10],
      // Wall separating living room from back rooms (z=0)
      [-10, -1.5, -0.5, 0.5], [1.5, 10, -0.5, 0.5],
      // Kitchen wall segments (x=-1.5)
      [-1.7, -1.3, -10, -4], [-1.7, -1.3, -1, 0],
      // Bedroom wall segments (x=1.5)
      [1.3, 1.7, -10, -3], [1.3, 1.7, -1, 0]
    ]

    // Block doors if locked
    if (!unlocked.includes('door-front')) walls.push([-1.5, 1.5, 9.5, 10.5])
    if (!unlocked.includes('door-garden')) walls.push([-1.5, 1.5, -10.5, -9.5])
    if (!unlocked.includes('door-kitchen')) walls.push([-1.7, -1.3, -4, -1]) // kitchen door gap
    if (!unlocked.includes('door-bedroom')) walls.push([1.3, 1.7, -3, -1]) // bedroom door gap

    let collisionX = false
    let collisionZ = false
    const radius = 0.4

    for (const [minX, maxX, minZ, maxZ] of walls) {
      if (nextX + radius > minX && nextX - radius < maxX && camera.position.z + radius > minZ && camera.position.z - radius < maxZ) {
        collisionX = true
      }
      if (camera.position.x + radius > minX && camera.position.x - radius < maxX && nextZ + radius > minZ && nextZ - radius < maxZ) {
        collisionZ = true
      }
    }

    if (!collisionX) camera.position.x = nextX
    if (!collisionZ) camera.position.z = nextZ

    // Camera Y — fixed height with subtle head bob
    let targetY = spawnPosition[1]
    const speedMagnitude = velocity.current.length()

    if (speedMagnitude > 0.01) {
      targetY += Math.sin(clockRef.current * 12) * 0.04

      // Footstep sound — timer-based, fires every 0.35 seconds while moving
      footstepTimer.current += delta
      if (footstepTimer.current > 0.35) {
        footstepTimer.current = 0
        triggerFootstepSound()
      }
    } else {
      footstepTimer.current = 0
    }

    // Bounds fallback
    camera.position.x = MathUtils.clamp(camera.position.x, bounds[0], bounds[1])
    camera.position.z = MathUtils.clamp(camera.position.z, bounds[2], bounds[3])

    // Smooth Y interpolation
    camera.position.y += (targetY - camera.position.y) * 0.1
  })

  return null
}
