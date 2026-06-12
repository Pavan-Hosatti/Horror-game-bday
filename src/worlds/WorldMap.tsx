import { useCallback, useMemo } from 'react'
import * as THREE from 'three'
import { useExperienceStore } from '../store'
import { allAssets } from '../utils/assetManifest'
import { MemoryTrigger } from '../components/Interactions/InteractiveObject'
import { JumpscareTrigger } from '../components/Interactions/JumpscareTrigger'
import { BedroomJumpscare } from '../components/Interactions/BedroomJumpscare'
import { PuzzleDoor } from '../components/Interactions/PuzzleDoor'
import { GiftBox } from '../components/Interactions/GiftBox'
import { Sofa, TVStand, IndianKitchen, Fridge, Bed, Wardrobe, CeilingFan, Window, WallClock, PhotoFrame } from '../components/Environment/Furniture'
import { AtmosphericParticles } from '../components/Effects/AtmosphericParticles'
import { playMemoryCollectSound, stopHorrorAmbience } from '../managers/AudioManager'

// Colors
const GRASS_COLOR = '#4a5d23'
const ROAD_COLOR = '#2b2b2b'
const PATH_COLOR = '#8b7355'
const WALL_OUTER = '#e3dac9'
const WALL_INNER = '#f5f5dc'
const ROOF_COLOR = '#8b0000'
const FLOOR_WOOD = '#5c4033'
const FLOOR_KITCHEN = '#d3d3d3'
const FLOOR_BEDROOM = '#8b658b'

export function WorldMap() {
  const unlockAsset = useExperienceStore((state) => state.unlockAsset)
  const currentMemoryIndex = useExperienceStore((state) => state.currentMemoryIndex)
  const setStoryText = useExperienceStore((state) => state.setStoryText)
  const setShowFinale = useExperienceStore((state) => state.setShowFinale)
  const setSpeechPromptActive = useExperienceStore((state) => state.setSpeechPromptActive)

  const handleMemoryInteract = useCallback(
    (assetId: string) => {
      unlockAsset(assetId)
      playMemoryCollectSound()
      
      // Story Progression (mentions 10, but 12 are available)
      const nextIndex = currentMemoryIndex + 1
      if (nextIndex === 1) setStoryText("🏠 Dwarka Krupa awaits! Walk to the front door and press E to unlock it.")
      else if (nextIndex === 2) setStoryText("🛋️ The living room holds so many memories! Look near the sofa for the next one.")
      else if (nextIndex === 3) setStoryText("📺 Movie nights! Now press E at the Kitchen & Bedroom doors to unlock them.")
      else if (nextIndex === 4) setStoryText("🍳 Maa's kitchen magic! Check the bedroom for the next memory.")
      else if (nextIndex === 5) setStoryText("🛏️ Sweet dreams in this room! Now head to the back door (garden) and press E.")
      else if (nextIndex === 6) setStoryText("🌿 Your garden is beautiful! Look in the corner for another memory.")
      else if (nextIndex === 7) setStoryText("🌸 Almost there! Walk down the path to the Grand Hall door and press E.")
      else if (nextIndex === 8) setStoryText("🎭 The Grand Hall! Find the memories near the gift area.")
      else if (nextIndex === 9) setStoryText("✨ One last memory to find — look near the gift box!")
      else if (nextIndex === 10) {
        // AUTOMATICALLY trigger speech prompt when 10th memory collected!
        setStoryText("🎁 ALL 10 MEMORIES FOUND! 🎉")
        
        // STOP horror ambience and footsteps!
        stopHorrorAmbience()
        
        setTimeout(() => {
          setSpeechPromptActive(true)
          // Exit pointer lock so user can interact with speech modal
          if (document.pointerLockElement) {
            try {
              document.exitPointerLock()
            } catch (e) {
              console.warn(e)
            }
          }
        }, 1500) // Small delay to show the celebration message
      }
      else if (nextIndex >= 11) setStoryText("💝 BONUS memories unlocked! You found them all!")
    },
    [unlockAsset, currentMemoryIndex, setStoryText, setSpeechPromptActive],
  )

  // 12 total memory locations (10 main + 2 bonus)
  const memoryLocations = useMemo(() => {
    return [
      // ── OUTSIDE (1) ──
      [0, 1.2, 18],      // 0: Driveway (outside, before front door)
      
      // ── LIVING ROOM (2) ──
      [4, 1.2, 5],       // 1: Living Room - near sofa side
      [-4, 1.2, 5],      // 2: Living Room - other side (NOT in front of TV)
      
      // ── KITCHEN (2) ── MOVED ONE HERE!
      [-5, 1.2, -5],     // 3: Kitchen center
      [-7, 1.2, -7],     // 4: Kitchen corner (NEW!)
      
      // ── BEDROOM (1) ──
      [6, 1.2, -7],      // 5: Bedroom
      
      // ── GARDEN (2) ──
      [0, 1.2, -13],     // 6: Garden entrance
      [-5, 1.2, -16],    // 7: Garden corner

      // ── HALL (1) ──
      [15, 1.2, -20],    // 8: Grand Hall entrance

      // ── GIFT ROOM (3) ──
      [25, 1.2, -20],    // 9: Approaching gift
      [28, 1.2, -20],    // 10: RIGHT IN FRONT OF GIFT BOX - THE 10TH MEMORY! 🎁
      [30, 1.2, -18],    // 11: BONUS #1 - To the side
    ] as [number, number, number][]
  }, [])

  return (
    <group>
      {/* ── EXTERIOR LIGHTING ── */}
      <ambientLight intensity={0.4} color="#e6f2ff" />
      <directionalLight position={[-15, 20, 15]} intensity={1.5} color="#fffcf5" shadow-mapSize={[2048, 2048]} />
      
      {/* Magic particles outside */}
      <AtmosphericParticles count={300} color="#b8e88e" speed={0.2} scale={30} size={1.5} />

      {/* ── TERRAIN ── */}
      {/* Grass — FLAT at y=0 */}
      <mesh position={[0, -0.01, -10]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[150, 150]} />
        <meshStandardMaterial color={GRASS_COLOR} roughness={1} />
      </mesh>

      {/* Road */}
      <mesh position={[0, 0.01, 25]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[100, 10]} />
        <meshStandardMaterial color={ROAD_COLOR} roughness={0.9} />
      </mesh>

      {/* Driveway */}
      <mesh position={[0, 0.01, 15]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4, 10]} />
        <meshStandardMaterial color={PATH_COLOR} roughness={0.8} />
      </mesh>

      {/* ── HOUSE EXTERIOR ── */}
      <group position={[0, 0, 0]}>
        {/* Foundation — FLAT, barely above ground */}
        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[20.5, 0.1, 20.5]} />
          <meshStandardMaterial color="#333333" />
        </mesh>

        {/* Outer Walls */}
        <mesh position={[-10, 2.5, 0]}>
          <boxGeometry args={[0.5, 5, 20]} />
          <meshStandardMaterial color={WALL_OUTER} roughness={0.9} />
        </mesh>
        <mesh position={[10, 2.5, 0]}>
          <boxGeometry args={[0.5, 5, 20]} />
          <meshStandardMaterial color={WALL_OUTER} roughness={0.9} />
        </mesh>
        {/* Back Wall (Door to Garden) */}
        <mesh position={[-5.75, 2.5, -10]}>
          <boxGeometry args={[8.5, 5, 0.5]} />
          <meshStandardMaterial color={WALL_OUTER} roughness={0.9} />
        </mesh>
        <mesh position={[5.75, 2.5, -10]}>
          <boxGeometry args={[8.5, 5, 0.5]} />
          <meshStandardMaterial color={WALL_OUTER} roughness={0.9} />
        </mesh>
        <mesh position={[0, 4.25, -10]}>
          <boxGeometry args={[3, 1.5, 0.5]} />
          <meshStandardMaterial color={WALL_OUTER} roughness={0.9} />
        </mesh>
        
        {/* Front Wall with Doorway */}
        <mesh position={[-5.75, 2.5, 10]}>
          <boxGeometry args={[8.5, 5, 0.5]} />
          <meshStandardMaterial color={WALL_OUTER} roughness={0.9} />
        </mesh>
        <mesh position={[5.75, 2.5, 10]}>
          <boxGeometry args={[8.5, 5, 0.5]} />
          <meshStandardMaterial color={WALL_OUTER} roughness={0.9} />
        </mesh>
        <mesh position={[0, 4.25, 10]}>
          <boxGeometry args={[3, 1.5, 0.5]} />
          <meshStandardMaterial color={WALL_OUTER} roughness={0.9} />
        </mesh>

        {/* Roof */}
        <mesh position={[0, 6.5, 0]}>
          <coneGeometry args={[16, 4, 4]} />
          <meshStandardMaterial color={ROOF_COLOR} roughness={0.8} />
        </mesh>
      </group>

      {/* ── HOUSE INTERIOR — ALL AT SAME GROUND LEVEL ── */}
      <group position={[0, 0, 0]}>
        {/* Living Room Floor — flat at y=0.02 */}
        <mesh position={[0, 0.02, 4.875]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[19.5, 9.75]} />
          <meshStandardMaterial color={FLOOR_WOOD} roughness={0.7} />
        </mesh>

        {/* Kitchen Floor (Left) */}
        <mesh position={[-5.675, 0.02, -4.875]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[8.15, 9.75]} />
          <meshStandardMaterial color={FLOOR_KITCHEN} roughness={0.7} metalness={0.1} />
        </mesh>

        {/* Bedroom Floor (Right) */}
        <mesh position={[5.675, 0.02, -4.875]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[8.15, 9.75]} />
          <meshStandardMaterial color={FLOOR_BEDROOM} roughness={0.8} />
        </mesh>

        {/* Hallway Floor (Center) */}
        <mesh position={[0, 0.02, -4.875]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.0, 9.75]} />
          <meshStandardMaterial color={FLOOR_WOOD} roughness={0.7} />
        </mesh>

        {/* Interior Walls */}
        {/* Wall between Kitchen and Hall */}
        <mesh position={[-1.5, 2.5, -7]}>
          <boxGeometry args={[0.2, 5, 6]} />
          <meshStandardMaterial color={WALL_INNER} roughness={0.9} />
        </mesh>
        <mesh position={[-1.5, 2.5, -0.5]}>
          <boxGeometry args={[0.2, 5, 1]} />
          <meshStandardMaterial color={WALL_INNER} roughness={0.9} />
        </mesh>
        <mesh position={[-1.5, 4.25, -2.5]}>
          <boxGeometry args={[0.2, 1.5, 3]} />
          <meshStandardMaterial color={WALL_INNER} roughness={0.9} />
        </mesh>
        
        {/* Wall between Bedroom and Hall (Split for Door) */}
        <mesh position={[1.5, 2.5, -6.375]}>
          <boxGeometry args={[0.2, 5, 6.75]} />
          <meshStandardMaterial color={WALL_INNER} roughness={0.9} />
        </mesh>
        <mesh position={[1.5, 2.5, -0.625]}>
          <boxGeometry args={[0.2, 5, 0.75]} />
          <meshStandardMaterial color={WALL_INNER} roughness={0.9} />
        </mesh>
        {/* Over-door frame */}
        <mesh position={[1.5, 4.25, -2]}>
          <boxGeometry args={[0.2, 1.5, 2]} />
          <meshStandardMaterial color={WALL_INNER} roughness={0.9} />
        </mesh>

        {/* Wall separating Living Room from back rooms */}
        <mesh position={[-5.75, 2.5, 0]}>
          <boxGeometry args={[8.5, 5, 0.2]} />
          <meshStandardMaterial color={WALL_INNER} roughness={0.9} />
        </mesh>
        <mesh position={[5.75, 2.5, 0]}>
          <boxGeometry args={[8.5, 5, 0.2]} />
          <meshStandardMaterial color={WALL_INNER} roughness={0.9} />
        </mesh>
        <mesh position={[0, 4.25, 0]}>
          <boxGeometry args={[3, 1.5, 0.2]} />
          <meshStandardMaterial color={WALL_INNER} roughness={0.9} />
        </mesh>

        {/* ── LIVING ROOM ── */}
        <Sofa position={[0, 0, 2]} />
        <TVStand position={[0, 0, 9]} />
        <CeilingFan position={[0, 4.8, 5]} />
        <WallClock position={[-9.7, 3, 5]} rotation={[0, Math.PI / 2, 0]} />
        
        {/* Living room photo frames WITH IMAGES */}
        <PhotoFrame 
          position={[-9.7, 3, 2]} 
          rotation={[0, Math.PI / 2, 0]} 
          imageUrl="/media/photos/appa amma -cute.jpeg"
        />
        <PhotoFrame 
          position={[-9.7, 3, 8]} 
          rotation={[0, Math.PI / 2, 0]} 
          color="#654321"
          imageUrl="/media/photos/appaamma dancing .jpeg"
        />

        {/* ── KITCHEN ── */}
        <IndianKitchen position={[-5, 0, -5]} />
        <Fridge position={[-9, 0, -2]} />

        {/* ── BEDROOM ── */}
        <Bed position={[5, 0, -8]} />
        <Wardrobe position={[9, 0, -3]} />
        <CeilingFan position={[5, 4.8, -5]} />
        <Window position={[9.7, 2.5, -7]} rotation={[0, -Math.PI / 2, 0]} />
        
        {/* Photo frames WITH ACTUAL IMAGES! */}
        <PhotoFrame 
          position={[1.7, 3, -8]} 
          rotation={[0, Math.PI / 2, 0]} 
          color="#3d2222"
          imageUrl="/media/photos/amma -school girl.jpeg"
        />
        <PhotoFrame 
          position={[1.7, 3, -5]} 
          rotation={[0, Math.PI / 2, 0]} 
          color="#654321"
          imageUrl="/media/photos/pretty-mummy-wearing-piinkdress.jpeg"
        />
        <PhotoFrame 
          position={[1.7, 3, -2]} 
          rotation={[0, Math.PI / 2, 0]} 
          color="#8b4513"
          imageUrl="/media/photos/mummy-pappa-marraige.jpeg"
        />
        <PhotoFrame 
          position={[9.7, 3, -5]} 
          rotation={[0, -Math.PI / 2, 0]} 
          color="#a0522d"
          imageUrl="/media/photos/me-akka-mummy young.jpeg"
        />
        <PhotoFrame 
          position={[9.7, 3, -3]} 
          rotation={[0, -Math.PI / 2, 0]} 
          color="#cd853f"
          imageUrl="/media/photos/me-small baby on amma .jpeg"
        />

        {/* ── INTERIOR LIGHTING ── */}
        <pointLight position={[0, 4, 5]} intensity={1.5} color="#ffe4b5" distance={15} />
        <pointLight position={[-5, 4, -5]} intensity={1.2} color="#ffffff" distance={10} />
        <pointLight position={[5, 4, -5]} intensity={0.8} color="#ffa07a" distance={10} />
        <pointLight position={[0, 4, -5]} intensity={0.8} color="#ffe4b5" distance={10} />
      </group>

      {/* ── THE GRAND HALL & GIFT ROOM ── */}
      <group position={[15, 0, -20]}>
        {/* Path from Garden to Hall */}
        <mesh position={[-10, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[10, 4]} />
          <meshStandardMaterial color={PATH_COLOR} roughness={0.8} />
        </mesh>

        {/* Grand Hall Floor */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[20, 10]} />
          <meshStandardMaterial color="#8b0000" roughness={0.3} />
        </mesh>

        {/* Hall Walls */}
        <mesh position={[0, 3, -5]}>
          <boxGeometry args={[20, 6, 0.5]} />
          <meshStandardMaterial color="#ffd700" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, 3, 5]}>
          <boxGeometry args={[20, 6, 0.5]} />
          <meshStandardMaterial color="#ffd700" roughness={0.4} metalness={0.6} />
        </mesh>

        {/* Gift Room (End of Hall) */}
        <mesh position={[15, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[8, 32]} />
          <meshStandardMaterial color="#ffffff" roughness={0.1} metalness={0.9} />
        </mesh>
        <mesh position={[15, 4, 0]}>
          <cylinderGeometry args={[8, 8, 8, 32, 1, true]} />
          <meshStandardMaterial color="#4b0082" roughness={0.4} side={THREE.DoubleSide} />
        </mesh>
        
        {/* Gift Room Lights */}
        <pointLight position={[15, 6, 0]} intensity={2} color="#ffffff" distance={15} />
        
        {/* The Gift Box */}
        <GiftBox position={[15, 0, 0]} onUnwrap={() => setShowFinale(true)} />
        <pointLight position={[0, 4, 0]} intensity={1} color="#ffff00" distance={20} />
      </group>

      {/* ── PUZZLE DOORS ── */}
      <PuzzleDoor 
        id="door-front"
        position={[0, 2, 10]}
        scale={[3, 4, 0.3]}
        question="What's Pappa's favorite dish that YOU make, Maa? (Be specific!)"
      />
      <PuzzleDoor 
        id="door-kitchen"
        position={[-1.5, 2, -2.5]}
        scale={[0.3, 4, 3]}
        type="text"
        question="Complete this: When life gives you lemons, Maa makes ___?"
      />
      <PuzzleDoor 
        id="door-bedroom"
        position={[1.5, 2, -2]}
        scale={[0.3, 4, 2]}
        question="Who's the most beautiful, caring, and strongest person in this house? (Hint: It's YOU!)"
      />
      <PuzzleDoor 
        id="door-garden"
        position={[0, 2, -10]}
        scale={[3, 4, 0.3]}
        question="If Maa was a flower, which one would she be? (Your favorite!)"
      />
      <PuzzleDoor 
        id="door-gift"
        position={[25, 2, -20]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[3, 4, 0.3]}
        question="Say one thing you're grateful to Maa for today! (Anything counts 💖)"
      />

      {/* ── JUMPSCARE PRANKS ── */}
      <JumpscareTrigger position={[0, 1.5, -3]} radius={2.5} />
      
      {/* KITCHEN EXIT JUMPSCARE - When leaving kitchen after getting memory! */}
      <JumpscareTrigger position={[-2, 1.5, -1]} radius={2.0} />
      
      {/* NEW: SCARY BEDROOM JUMPSCARES - Each one is DIFFERENT! */}
      {/* 1. FACE - Near bed, first time */}
      <BedroomJumpscare position={[6, 1.5, -8.5]} radius={1.8} scareType="face" />
      
      {/* 2. CRAWL - Under bed, second approach */}
      <BedroomJumpscare position={[4, 1.5, -7]} radius={2.0} scareType="crawl" />
      
      {/* 3. GHOST - Near wardrobe/cupboard */}
      <BedroomJumpscare position={[8.5, 1.5, -3]} radius={2.2} scareType="ghost" />

      {/* ── MEMORY TRIGGERS — Show next 5 uncollected memories ── */}
      {Array.from({ length: Math.min(5, Math.max(0, 11 - currentMemoryIndex)) }).map((_, offset) => {
        const idx = currentMemoryIndex + offset
        if (idx >= 11 || !allAssets[idx] || !memoryLocations[idx]) return null
        const pos = memoryLocations[idx]
        const isNext = offset === 0

        return (
          <group key={`memory-${idx}`}>
            {/* Floating spinning diamond */}
            <mesh
              position={[pos[0], pos[1] + 0.5, pos[2]]}
              rotation={[0, Date.now() * 0.0005 * (idx + 1), Math.PI / 4]}
            >
              <octahedronGeometry args={[isNext ? 0.5 : 0.3, 0]} />
              <meshBasicMaterial color={isNext ? '#ffda79' : '#ffffbb'} />
            </mesh>

            {/* Soft glow underneath */}
            <pointLight position={[pos[0], pos[1] + 1, pos[2]]} color="#ffda79" intensity={isNext ? 3 : 1} distance={6} />

            {/* The actual clickable trigger */}
            <MemoryTrigger
              position={pos}
              onInteract={() => handleMemoryInteract(allAssets[idx].id)}
              label={allAssets[idx].label}
            />
          </group>
        )
      })}
    </group>
  )
}
