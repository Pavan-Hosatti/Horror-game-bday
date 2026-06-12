import { memo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// ══════════════════════════════════════════════════════════════════════
//  LIVING ROOM — Sofa
// ══════════════════════════════════════════════════════════════════════
export const Sofa = memo(function Sofa({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Base cushion */}
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[4, 0.5, 1.5]} />
        <meshStandardMaterial color="#3a4b5c" roughness={0.9} />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, 0.9, -0.6]}>
        <boxGeometry args={[4, 1.2, 0.3]} />
        <meshStandardMaterial color="#3a4b5c" roughness={0.9} />
      </mesh>
      {/* Armrests */}
      <mesh position={[-1.9, 0.7, 0]}>
        <boxGeometry args={[0.3, 0.8, 1.5]} />
        <meshStandardMaterial color="#2d3a47" roughness={0.9} />
      </mesh>
      <mesh position={[1.9, 0.7, 0]}>
        <boxGeometry args={[0.3, 0.8, 1.5]} />
        <meshStandardMaterial color="#2d3a47" roughness={0.9} />
      </mesh>
      {/* Cushion pillows */}
      <mesh position={[-1.1, 0.55, 0]}>
        <boxGeometry args={[1.3, 0.2, 1.3]} />
        <meshStandardMaterial color="#4a5d70" roughness={0.95} />
      </mesh>
      <mesh position={[1.1, 0.55, 0]}>
        <boxGeometry args={[1.3, 0.2, 1.3]} />
        <meshStandardMaterial color="#4a5d70" roughness={0.95} />
      </mesh>
    </group>
  )
})

// ══════════════════════════════════════════════════════════════════════
//  LIVING ROOM — TV Stand with Birthday Message
// ══════════════════════════════════════════════════════════════════════
export const TVStand = memo(function TVStand({ position }: { position: [number, number, number] }) {
  // Create a canvas texture for the TV screen with birthday message
  const canvasTexRef = useRef<THREE.CanvasTexture | null>(null)

  if (!canvasTexRef.current) {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 288
    const c = canvas.getContext('2d')!
    
    // Background gradient
    const grad = c.createLinearGradient(0, 0, 512, 288)
    grad.addColorStop(0, '#1a0a2e')
    grad.addColorStop(0.5, '#2d1b4e')
    grad.addColorStop(1, '#0f0520')
    c.fillStyle = grad
    c.fillRect(0, 0, 512, 288)
    
    // Decorative sparkles
    for (let i = 0; i < 40; i++) {
      c.beginPath()
      c.arc(Math.random() * 512, Math.random() * 288, Math.random() * 2 + 0.5, 0, Math.PI * 2)
      c.fillStyle = `rgba(255, 215, 0, ${Math.random() * 0.6 + 0.2})`
      c.fill()
    }

    // Main text
    c.textAlign = 'center'
    c.fillStyle = '#ffd700'
    c.font = 'bold 42px Georgia, serif'
    c.shadowColor = '#ffd700'
    c.shadowBlur = 15
    c.fillText('Happy Birthday', 256, 110)
    
    c.font = 'bold 56px Georgia, serif'
    c.fillStyle = '#fff'
    c.shadowColor = '#fff'
    c.shadowBlur = 20
    c.fillText('Amma ❤️', 256, 180)

    c.shadowBlur = 0
    c.font = '20px Arial, sans-serif'
    c.fillStyle = '#e0b0ff'
    c.fillText('We love you more than words can say', 256, 230)

    canvasTexRef.current = new THREE.CanvasTexture(canvas)
  }

  return (
    <group position={position} rotation={[0, Math.PI, 0]}>
      {/* TV Unit / Cabinet */}
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[5, 0.8, 1]} />
        <meshStandardMaterial color="#222" roughness={0.6} />
      </mesh>
      {/* TV Frame */}
      <mesh position={[0, 2, 0]}>
        <boxGeometry args={[4, 2.2, 0.1]} />
        <meshStandardMaterial color="#050505" roughness={0.1} />
      </mesh>
      {/* TV Screen — Birthday Message */}
      <mesh position={[0, 2, 0.06]}>
        <planeGeometry args={[3.8, 2]} />
        <meshBasicMaterial map={canvasTexRef.current} />
      </mesh>
      {/* Ambient glow from TV */}
      <pointLight position={[0, 2, 1]} intensity={0.3} color="#6a4caa" distance={4} />
    </group>
  )
})

// ══════════════════════════════════════════════════════════════════════
//  LIVING ROOM — Revolving Ceiling Fan
// ══════════════════════════════════════════════════════════════════════
export const CeilingFan = memo(function CeilingFan({ position }: { position: [number, number, number] }) {
  const bladeGroupRef = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (bladeGroupRef.current) {
      bladeGroupRef.current.rotation.y += delta * 3 // smooth revolution
    }
  })

  return (
    <group position={position}>
      {/* Rod */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.8, 8]} />
        <meshStandardMaterial color="#888" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Motor housing */}
      <mesh position={[0, -0.4, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.3, 16]} />
        <meshStandardMaterial color="#fff" roughness={0.3} />
      </mesh>
      {/* Spinning blades */}
      <group ref={bladeGroupRef} position={[0, -0.55, 0]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[0, 0, 0]} rotation={[0, (Math.PI / 2) * i, 0]}>
            <boxGeometry args={[2.5, 0.03, 0.35]} />
            <meshStandardMaterial color="#5c4033" roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  )
})

// ══════════════════════════════════════════════════════════════════════
//  KITCHEN — Modern Indian L-Shape (Matching Reference Photo)
//  Grey cabinets, white marble counter, backsplash, chimney, shelves
// ══════════════════════════════════════════════════════════════════════
export const IndianKitchen = memo(function IndianKitchen({ position }: { position: [number, number, number] }) {
  const CABINET_COLOR = '#6b6b6b'    // grey cabinets
  const COUNTER_COLOR = '#f0e6d3'    // white marble
  const BACKSPLASH = '#d8d8d8'       // light grey patterned area
  const SHELF_COLOR = '#c49a6c'      // wooden shelves

  return (
    <group position={position}>
      {/* ── BACK WALL COUNTER (Long edge) ── */}
      {/* Lower cabinets */}
      <mesh position={[0, 0.45, -0.5]}>
        <boxGeometry args={[8, 0.9, 1.2]} />
        <meshStandardMaterial color={CABINET_COLOR} roughness={0.5} />
      </mesh>
      {/* White marble countertop */}
      <mesh position={[0, 0.95, -0.5]}>
        <boxGeometry args={[8.1, 0.08, 1.3]} />
        <meshStandardMaterial color={COUNTER_COLOR} roughness={0.15} metalness={0.05} />
      </mesh>

      {/* Backsplash */}
      <mesh position={[0, 1.5, -1.05]}>
        <boxGeometry args={[8, 1, 0.1]} />
        <meshStandardMaterial color={BACKSPLASH} roughness={0.3} />
      </mesh>

      {/* ── UPPER CABINETS ── */}
      <mesh position={[-2.5, 2.8, -0.8]}>
        <boxGeometry args={[2.5, 1.2, 0.5]} />
        <meshStandardMaterial color={CABINET_COLOR} roughness={0.5} />
      </mesh>
      <mesh position={[2.5, 2.8, -0.8]}>
        <boxGeometry args={[2.5, 1.2, 0.5]} />
        <meshStandardMaterial color={CABINET_COLOR} roughness={0.5} />
      </mesh>

      {/* ── CHIMNEY / RANGE HOOD (Center) ── */}
      <mesh position={[0, 2.8, -0.7]}>
        <boxGeometry args={[1.5, 1.2, 0.6]} />
        <meshStandardMaterial color="#222" roughness={0.3} metalness={0.7} />
      </mesh>
      {/* Chimney pipe going up */}
      <mesh position={[0, 3.8, -0.7]}>
        <boxGeometry args={[0.6, 1, 0.4]} />
        <meshStandardMaterial color="#333" roughness={0.3} metalness={0.7} />
      </mesh>

      {/* ── OPEN SHELVES (Wooden, sides) ── */}
      <mesh position={[-3.5, 2.2, -0.8]}>
        <boxGeometry args={[0.8, 0.06, 0.4]} />
        <meshStandardMaterial color={SHELF_COLOR} roughness={0.6} />
      </mesh>
      <mesh position={[3.5, 2.2, -0.8]}>
        <boxGeometry args={[0.8, 0.06, 0.4]} />
        <meshStandardMaterial color={SHELF_COLOR} roughness={0.6} />
      </mesh>

      {/* ── LEFT WING (L-shape return) ── */}
      {/* Lower cabinets */}
      <mesh position={[-3.5, 0.45, 1.5]}>
        <boxGeometry args={[1.2, 0.9, 3.5]} />
        <meshStandardMaterial color={CABINET_COLOR} roughness={0.5} />
      </mesh>
      {/* Marble countertop */}
      <mesh position={[-3.5, 0.95, 1.5]}>
        <boxGeometry args={[1.3, 0.08, 3.6]} />
        <meshStandardMaterial color={COUNTER_COLOR} roughness={0.15} metalness={0.05} />
      </mesh>

      {/* ── STEEL SINK (on left wing) ── */}
      <mesh position={[-3.5, 0.97, 0.5]}>
        <boxGeometry args={[0.8, 0.04, 0.6]} />
        <meshStandardMaterial color="#a8a8a8" metalness={1} roughness={0.15} />
      </mesh>
      {/* Tap */}
      <mesh position={[-3.5, 1.3, 0.2]}>
        <cylinderGeometry args={[0.03, 0.03, 0.6, 8]} />
        <meshStandardMaterial color="#c0c0c0" metalness={0.95} roughness={0.1} />
      </mesh>

      {/* ── GAS STOVE (2-burner on back counter) ── */}
      <group position={[0, 1.02, -0.5]}>
        {/* Stove base */}
        <mesh>
          <boxGeometry args={[1.2, 0.06, 0.8]} />
          <meshStandardMaterial color="#222" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Left burner ring */}
        <mesh position={[-0.3, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.15, 0.02, 8, 16]} />
          <meshStandardMaterial color="#444" metalness={0.8} />
        </mesh>
        {/* Right burner ring */}
        <mesh position={[0.3, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.15, 0.02, 8, 16]} />
          <meshStandardMaterial color="#444" metalness={0.8} />
        </mesh>
      </group>
    </group>
  )
})

// ══════════════════════════════════════════════════════════════════════
//  KITCHEN — Fridge
// ══════════════════════════════════════════════════════════════════════
export const Fridge = memo(function Fridge({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Main body */}
      <mesh position={[0, 1.8, 0]}>
        <boxGeometry args={[1.5, 3.6, 1.5]} />
        <meshStandardMaterial color="#c0c0c0" roughness={0.2} metalness={0.8} />
      </mesh>
      {/* Door line */}
      <mesh position={[0, 2.5, 0.76]}>
        <boxGeometry args={[1.3, 0.04, 0.02]} />
        <meshStandardMaterial color="#888" metalness={0.9} />
      </mesh>
      {/* Top handle */}
      <mesh position={[0.55, 3, 0.8]}>
        <boxGeometry args={[0.05, 0.6, 0.08]} />
        <meshStandardMaterial color="#777" metalness={0.9} roughness={0.15} />
      </mesh>
      {/* Bottom handle */}
      <mesh position={[0.55, 1.5, 0.8]}>
        <boxGeometry args={[0.05, 0.6, 0.08]} />
        <meshStandardMaterial color="#777" metalness={0.9} roughness={0.15} />
      </mesh>
    </group>
  )
})

// ══════════════════════════════════════════════════════════════════════
//  BEDROOM — Bed with Colorful Indian Bedsheet
// ══════════════════════════════════════════════════════════════════════
export const Bed = memo(function Bed({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Wooden frame */}
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[4.2, 0.6, 4.2]} />
        <meshStandardMaterial color="#4a2e2e" roughness={0.8} />
      </mesh>
      {/* Mattress */}
      <mesh position={[0, 0.7, 0]}>
        <boxGeometry args={[3.8, 0.3, 3.8]} />
        <meshStandardMaterial color="#fff8f0" roughness={0.95} />
      </mesh>
      {/* Colorful bedsheet/blanket */}
      <mesh position={[0, 0.87, 0.3]}>
        <boxGeometry args={[3.6, 0.05, 2.8]} />
        <meshStandardMaterial color="#c94c4c" roughness={0.9} />
      </mesh>
      {/* Pillow 1 */}
      <mesh position={[-0.8, 0.95, -1.4]}>
        <boxGeometry args={[1.2, 0.2, 0.6]} />
        <meshStandardMaterial color="#f5f0e1" roughness={0.95} />
      </mesh>
      {/* Pillow 2 */}
      <mesh position={[0.8, 0.95, -1.4]}>
        <boxGeometry args={[1.2, 0.2, 0.6]} />
        <meshStandardMaterial color="#f5f0e1" roughness={0.95} />
      </mesh>
      {/* Headboard */}
      <mesh position={[0, 1.5, -2]}>
        <boxGeometry args={[4.2, 1.5, 0.2]} />
        <meshStandardMaterial color="#3d2222" roughness={0.7} />
      </mesh>
    </group>
  )
})

// ══════════════════════════════════════════════════════════════════════
//  BEDROOM — Wardrobe
// ══════════════════════════════════════════════════════════════════════
export const Wardrobe = memo(function Wardrobe({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 2, 0]}>
        <boxGeometry args={[2.5, 4, 1.5]} />
        <meshStandardMaterial color="#5c4033" roughness={0.7} />
      </mesh>
      {/* Left door */}
      <mesh position={[-0.6, 2, 0.76]}>
        <boxGeometry args={[1.2, 3.8, 0.05]} />
        <meshStandardMaterial color="#4a332a" roughness={0.7} />
      </mesh>
      {/* Right door */}
      <mesh position={[0.6, 2, 0.76]}>
        <boxGeometry args={[1.2, 3.8, 0.05]} />
        <meshStandardMaterial color="#4a332a" roughness={0.7} />
      </mesh>
      {/* Handles */}
      <mesh position={[-0.1, 2, 0.8]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#ffd700" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[0.1, 2, 0.8]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#ffd700" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  )
})

// ══════════════════════════════════════════════════════════════════════
//  BEDROOM — Window with Frame & Glass
// ══════════════════════════════════════════════════════════════════════
export const Window = memo(function Window({ position, rotation = [0, 0, 0] }: { position: [number, number, number]; rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Window frame */}
      <mesh>
        <boxGeometry args={[2.5, 2, 0.15]} />
        <meshStandardMaterial color="#5c4033" roughness={0.7} />
      </mesh>
      {/* Glass pane left */}
      <mesh position={[-0.55, 0, 0.01]}>
        <planeGeometry args={[1, 1.6]} />
        <meshStandardMaterial color="#87ceeb" transparent opacity={0.3} roughness={0} metalness={0.1} />
      </mesh>
      {/* Glass pane right */}
      <mesh position={[0.55, 0, 0.01]}>
        <planeGeometry args={[1, 1.6]} />
        <meshStandardMaterial color="#87ceeb" transparent opacity={0.3} roughness={0} metalness={0.1} />
      </mesh>
      {/* Cross bar horizontal */}
      <mesh>
        <boxGeometry args={[2.3, 0.08, 0.16]} />
        <meshStandardMaterial color="#5c4033" roughness={0.7} />
      </mesh>
      {/* Cross bar vertical */}
      <mesh>
        <boxGeometry args={[0.08, 1.8, 0.16]} />
        <meshStandardMaterial color="#5c4033" roughness={0.7} />
      </mesh>
      {/* Sunlight streaming in */}
      <pointLight position={[0, 0, 1]} intensity={0.5} color="#fff8e1" distance={6} />
    </group>
  )
})

// ══════════════════════════════════════════════════════════════════════
//  INDIAN HOME — Wall Clock
// ══════════════════════════════════════════════════════════════════════
export const WallClock = memo(function WallClock({ position, rotation = [0, 0, 0] }: { position: [number, number, number]; rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Clock body */}
      <mesh>
        <cylinderGeometry args={[0.5, 0.5, 0.05, 24]} />
        <meshStandardMaterial color="#8b4513" roughness={0.7} />
      </mesh>
      {/* Face */}
      <mesh position={[0, 0, 0.03]} rotation={[0, 0, 0]}>
        <circleGeometry args={[0.45, 24]} />
        <meshStandardMaterial color="#fffff0" />
      </mesh>
    </group>
  )
})

// ══════════════════════════════════════════════════════════════════════
//  INDIAN HOME — Photo Frame on Wall with actual image
// ══════════════════════════════════════════════════════════════════════
export const PhotoFrame = memo(function PhotoFrame({ 
  position, 
  rotation = [0, 0, 0], 
  color = '#8b4513',
  imageUrl 
}: { 
  position: [number, number, number]; 
  rotation?: [number, number, number]; 
  color?: string;
  imageUrl?: string;
}) {
  const textureRef = useRef<THREE.Texture | null>(null)

  // Load texture if imageUrl is provided
  if (imageUrl && !textureRef.current) {
    const loader = new THREE.TextureLoader()
    textureRef.current = loader.load(imageUrl)
  }

  return (
    <group position={position} rotation={rotation}>
      {/* Frame */}
      <mesh>
        <boxGeometry args={[1, 0.8, 0.05]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      {/* Photo area */}
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[0.8, 0.6]} />
        {imageUrl && textureRef.current ? (
          <meshStandardMaterial map={textureRef.current} />
        ) : (
          <meshStandardMaterial color="#e8d5b7" />
        )}
      </mesh>
    </group>
  )
})
