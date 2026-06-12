import { useEffect, useRef } from 'react'
import './MobileJoystick.css'

interface MobileJoystickProps {
  onMove?: (x: number, y: number) => void
}

export function MobileJoystick({ onMove }: MobileJoystickProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const stickRef = useRef<HTMLDivElement>(null)
  const touchRef = useRef<Touch | null>(null)

  useEffect(() => {
    const container = containerRef.current
    const stick = stickRef.current

    if (!container || !stick) return

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 0) return

      touchRef.current = e.touches[0]
    }

    const handleTouchMove = (e: TouchEvent) => {
      if (!touchRef.current) return

      const touch = Array.from(e.touches).find((t) => t.identifier === touchRef.current!.identifier)

      if (!touch) return

      const rect = container.getBoundingClientRect()
      const centerX = rect.width / 2
      const centerY = rect.height / 2

      const x = touch.clientX - rect.left - centerX
      const y = touch.clientY - rect.top - centerY

      const distance = Math.sqrt(x * x + y * y)
      const maxDistance = rect.width / 2 - 8

      const clampedX = distance > maxDistance ? (x / distance) * maxDistance : x
      const clampedY = distance > maxDistance ? (y / distance) * maxDistance : y

      stick.style.transform = `translate(calc(-50% + ${clampedX}px), calc(-50% + ${clampedY}px))`

      const normalizedX = clampedX / maxDistance
      const normalizedY = clampedY / maxDistance

      onMove?.(normalizedX, normalizedY)
    }

    const handleTouchEnd = () => {
      touchRef.current = null

      if (stick) {
        stick.style.transform = 'translate(-50%, -50%)'
      }

      onMove?.(0, 0)
    }

    container.addEventListener('touchstart', handleTouchStart)
    window.addEventListener('touchmove', handleTouchMove)
    window.addEventListener('touchend', handleTouchEnd)

    return () => {
      container.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('touchend', handleTouchEnd)
    }
  }, [onMove])

  return (
    <div className="mobile-joystick" ref={containerRef}>
      <div className="mobile-joystick__stick" ref={stickRef} />
    </div>
  )
}
