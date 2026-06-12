Fix & Polish Maa Birthday Website — AAA Game-Style Experience
Problem Diagnosis
After thorough analysis of every file in the codebase and live browser testing, here's what's actually happening:

What's Working ✅
The tech stack is solid: React + Three.js + R3F + Rapier + GSAP + Howler — this is the right set of libraries for what you're building. No need for Unity, Godot, or a game engine. Three.js (via React Three Fiber) is the industry standard for cinematic 3D web experiences.
Preloader loads correctly to 100%
HUD overlay (brand badge, scene navigator, controls hint) renders beautifully
All 25 media assets (photos + videos) load fine — no 404s
Scene switching (keys 1-4 and buttons) works at the state level
What's Broken 🔴
1. Camera Stuck Inside Geometry → Black Screen
The first-person camera spawns at [0, 1.7, 0] and the physics body at [0, 2, 2], but the House scene box geometry is centered at [0, 2, 0] with dimensions [8, 4, 8]. The camera syncs to the physics body which can clip into walls. When the player faces certain directions, they see the inside of BackSide materials which appear as dark surfaces, or look straight at the floor. This is why you see a mostly black/dark screen.

2. WebGL Context Loss on Gift Scene
The Gift scene imports EffectComposer, Bloom, Vignette, and Noise from @react-three/postprocessing + BlendFunction from postprocessing, but never actually renders them in JSX. The House scene has the same unused imports. These imports pull in heavy shader compilation. Combined with MeshTransmissionMaterial (which uses FBO render targets) across 4+ memory triggers, SoftShadows (not in JSX but imported), the Environment preset (HDR texture), and 2048×2048 shadow maps — it causes GPU memory exhaustion → WebGL context lost.

3. Missing SoftShadows in JSX
SoftShadows is imported in 
ExperienceCanvas.tsx
 but never rendered. This is a dead import.

4. MeshReflectorMaterial imported but never used
Both 
House.tsx
 and 
Gift.tsx
 import MeshReflectorMaterial from drei but never render it.

5. Unused postprocessing imports in House and Gift
House and Gift import EffectComposer, Bloom, Vignette, Noise, BlendFunction but the JSX never includes <EffectComposer>. These cause shader compilation overhead for nothing.

6. Low FPS (~14)
MeshTransmissionMaterial with samples={16} and backside renders the scene multiple times per frame per crystal. With 4-6 crystals visible, that's 64-96 extra render passes. Combined with 2048² shadow maps, this crushes performance.

Technology Assessment
IMPORTANT

You do NOT need Unity, Godot, or any game engine. Your current stack is exactly right:

Three.js / R3F — the gold standard for 3D web experiences
GSAP — the best animation library for cinematic web effects
Rapier — good physics engine (though it's overkill here — we'll simplify)
Howler — solid audio library
The problems are bugs and configuration issues, not technology choices.

Proposed Changes
Phase 1: Critical Bug Fixes (Black Screen + Crashes)
[MODIFY] 
ExperienceCanvas.tsx
Remove unused SoftShadows import
Drop the heavy <Physics> wrapper entirely — we don't need a full physics simulation for a birthday memory experience. Replace Rapier with simple camera controls using drei's built-in helpers
Replace FirstPersonController (Rapier-based) with a lightweight orbit/pointer-lock camera that doesn't require physics body sync
Reduce shadow map size from 2048 to 1024
Add frameloop="demand" or performance hints
Add React error boundary around the Canvas to prevent white-screen crashes
[MODIFY] 
FirstPersonController.tsx
Complete rewrite — Remove all Rapier physics dependencies (RigidBody, CapsuleCollider, useRapier)
Replace with a clean, lightweight WASD + mouse-look controller using only Three.js math (no physics engine)
Fix camera spawn position to be safely inside each room
Add Y-axis clamping so the camera can't clip through floors/ceilings
Add smooth interpolation (lerp) for movement to feel AAA-quality
Phase 2: Scene Fixes (Fix each world)
[MODIFY] 
House.tsx
Remove unused EffectComposer, Bloom, Vignette, Noise, BlendFunction, MeshReflectorMaterial imports
Remove RigidBody wrappers (no longer using physics)
Fix camera spawn point — ensure player starts safely inside the room looking at the crystals
Reduce MeshTransmissionMaterial samples from 16 to 4 for performance
Add warm interior lighting with point lights for cozy atmosphere
[MODIFY] 
Garden.tsx
Remove RigidBody wrappers
Remove dead useEffect
Add sky/environment preset for outdoor feel
Add atmospheric particles for garden magic
[MODIFY] 
Hall.tsx
Remove RigidBody wrappers
Remove dead useEffect
Add dramatic spotlight lighting for gallery feel
[MODIFY] 
Gift.tsx
Remove unused EffectComposer, Bloom, Vignette, Noise, BlendFunction, MeshReflectorMaterial imports
Remove RigidBody wrappers (especially the dynamic one on the gift box — it was causing it to fall through the floor!)
Remove dead useEffect
Add cinematic post-processing effects (Bloom only, lightweight) — rendered properly this time
Phase 3: Visual Polish (AAA Quality)
[MODIFY] 
InteractiveObject.tsx
Reduce MeshTransmissionMaterial samples from 16 → 4 (huge perf win, nearly identical visual)
Add glow/emission pulse animation using useFrame
Add a label/tooltip that shows the memory name when hovering
[NEW] src/components/Effects/PostProcessingEffects.tsx
Create a centralized, lightweight post-processing component
Only Bloom with low intensity + Vignette — no Noise (it looks bad and costs performance)
Conditionally applied per scene
[MODIFY] 
MemoryReveal.tsx
Add GSAP entry/exit animations for the reveal modal
Add blur background effect
Photo zoom-in effect on reveal
[MODIFY] 
SceneTransitionManager.tsx
Add scene title text during the transition fade (show "Now Entering: Garden" during the black screen)
Add subtle camera movement during transition
Phase 4: Performance Optimization
[MODIFY] 
package.json
Remove @react-three/rapier dependency entirely (saves ~200KB+ of WASM + JS)
This is the single biggest performance and bundle size win
General optimizations across all files:
Use useMemo for geometries and materials to prevent recreation on re-render
Add dispose calls in cleanup effects for Three.js objects
Use instanced rendering where possible (e.g., multiple similar crystals)
Open Questions
IMPORTANT

Camera style preference: Right now it's a first-person WASD controller. Would you prefer:

First-person (WASD + mouse look) — like a game, you walk around freely
Guided tour (auto-camera) — the camera moves on a path automatically, cinematic style (more like a movie)
Orbit controls — click and drag to rotate around a center point (simpler, works well on mobile)
I recommend Option 1 (first-person) since you said AAA game style, but Option 2 (guided tour) would be more accessible for your mom to use.

IMPORTANT

Mobile support: Your mom will likely open this on a phone. The current mobile joystick is basic. Should I prioritize making it work smoothly on mobile with touch controls, or is desktop-first fine?

Verification Plan
Automated Tests
npx tsc --noEmit — zero TypeScript errors
npx vite build — clean build with no warnings about unused imports
Manual Verification
Launch dev server and verify:
✅ Preloader loads to 100% and transitions smoothly
✅ Home scene renders with visible room, crystals, and lighting
✅ WASD movement works without clipping through walls
✅ All 4 scenes render properly (no black screen)
✅ Clicking crystals opens memory reveal with photo
✅ Scene transitions (1-4 keys) work without WebGL context loss
✅ Gift scene loads without crash
✅ FPS stays above 30 on average hardware
✅ Mobile touch controls work