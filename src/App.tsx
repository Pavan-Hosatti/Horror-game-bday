import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { useExperienceStore } from './store'
import { Preloader } from './worlds/Preloader/Preloader'
import { ExperienceCanvas } from './components/Player/ExperienceCanvas'
import { AudioManager } from './managers/AudioManager'
import { MemoryReveal } from './components/UI/MemoryReveal'
import { IntroScreen } from './components/UI/IntroScreen'
import { JumpscareOverlay } from './components/UI/JumpscareOverlay'
import { BedroomJumpscareOverlay } from './components/UI/BedroomJumpscareOverlay'
import { PuzzleOverlay } from './components/UI/PuzzleOverlay'
import { FinaleOverlay } from './components/UI/FinaleOverlay'
import { SpeechOverlay } from './components/UI/SpeechOverlay'
import { PuzzleInteractHint } from './components/Interactions/PuzzleDoor'
import { CONFIG } from './config'
import { allAssets } from './utils/assetManifest'
import './components/Narrative/NarrativeOverlay.css'
import './worlds/Preloader/Preloader.css'
import './components/Player/ExperienceCanvas.css'
import './components/UI/IntroScreen.css'
import './managers/AudioManager.css'
import './App.css'

function App() {
  const [ready, setReady] = useState(false)
  const [showCreatorReveal, setShowCreatorReveal] = useState(false)

  const discoveredAssets = useExperienceStore((state) => state.discoveredAssets)
  const totalMemories = useExperienceStore((state) => state.totalMemories)
  const gameStarted = useExperienceStore((state) => state.gameStarted)
  const storyText = useExperienceStore((state) => state.storyText)

  const unlockedCount = discoveredAssets.length
  const progress = Math.round((unlockedCount / totalMemories) * 100)

  const creatorAsset = useMemo(
    () =>
      allAssets.find(
        (asset) => asset.label === 'Original creator' || asset.id.includes('og creator'),
      ),
    [],
  )

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 4500)
    return () => window.clearTimeout(timer)
  }, [])

  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 22 }, (_, index) => {
        const left = 3 + ((index * 11) % 94)
        const delay = ((index * 0.17) % 1.8).toFixed(2)
        const duration = (2.8 + (index % 6) * 0.4).toFixed(2)
        const rotate = ((index * 43) % 360).toFixed(0)
        const hue = 28 + (index % 4) * 12

        return {
          id: `confetti-${index}`,
          style: {
            '--confetti-left': `${left}%`,
            '--confetti-delay': `${delay}s`,
            '--confetti-duration': `${duration}s`,
            '--confetti-rotate': `${rotate}deg`,
            '--confetti-hue': `${hue}`,
          } as CSSProperties,
        }
      }),
    [],
  )

  return (
    <main className="experience-shell">
      <div className="experience-backdrop" aria-hidden="true" />

      {!ready ? (
        <Preloader />
      ) : !gameStarted ? (
        <IntroScreen />
      ) : (
        <>
          <AudioManager />

          {/* ── Top-left brand badge ── */}
          <header className="hud-brand">
            <p className="hud-brand__eyebrow">Birthday Quest</p>
            <h1 className="hud-brand__name">{CONFIG.MOM_NAME}</h1>
            <p className="hud-brand__tagline">An interactive memory experience</p>
          </header>

          {/* ── Top-center story prompt ── */}
          {storyText && (
            <div className="hud-story-prompt" style={{ position: 'absolute', top: '2rem', left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.6)', padding: '1rem 2rem', borderRadius: '8px', color: '#ffda79', zIndex: 50, border: '1px solid #ffda79', textAlign: 'center', maxWidth: '600px' }}>
              <p style={{ margin: 0, fontSize: '1.2rem', textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>{storyText}</p>
            </div>
          )}

          {/* ── Top-right status panel ── */}
          <aside className="hud-status-panel">
            <div className="hud-progress">
              <div className="hud-progress__row">
                <span className="hud-progress__label">Memories Found</span>
                <span className="hud-progress__count">{unlockedCount}<span className="hud-progress__total">/{totalMemories}</span></span>
              </div>
              <div className="hud-progress__track" aria-hidden="true">
                <span style={{ width: `${Math.max(progress, 2)}%` }} />
              </div>
            </div>

            <button
              type="button"
              className="hud-creator-btn"
              onClick={() => setShowCreatorReveal(true)}
            >
              <span aria-hidden="true">✦</span> The Architect
            </button>
          </aside>

          {/* ── Controls hint (bottom-left) ── */}
          <div className="hud-controls-hint">
            <span>Click to lock view</span>
            <span className="hud-key">W A S D</span>
            <span>to move</span>
            <span className="hud-key">E</span>
            <span>open doors</span>
          </div>

          <PuzzleInteractHint />

          <ExperienceCanvas />

          {/* ── Creator reveal modal ── */}
          {showCreatorReveal && (
            <section className="creator-reveal" role="dialog" aria-modal="true">
              <div className="creator-reveal__backdrop" onClick={() => setShowCreatorReveal(false)} />
              <div className="creator-reveal__spotlight" aria-hidden="true" />
              <div className="creator-reveal__confetti" aria-hidden="true">
                {confettiPieces.map((piece) => (
                  <span key={piece.id} style={piece.style} />
                ))}
              </div>

              <div className="creator-reveal__panel">
                <button
                  type="button"
                  className="creator-reveal__close"
                  onClick={() => setShowCreatorReveal(false)}
                  aria-label="Close creator reveal"
                >
                  ✕
                </button>

                <p className="creator-reveal__eyebrow">The Architect Behind The Magic</p>
                <h2 className="creator-reveal__title">
                  {CONFIG.SON_NAME}
                </h2>
                <p className="creator-reveal__role">Chief Chaos Engineer & Professional Mama's Boy</p>

                {creatorAsset && (
                  <img
                    src={creatorAsset.url}
                    alt="Original creator"
                    className="creator-reveal__photo"
                  />
                )}

                <p className="creator-reveal__body">
                  This entire universe was crafted with 4% planning, 96% love for{' '}
                  <strong>{CONFIG.MOM_NAME}</strong>, and fully certified dramatic excellence.
                </p>
                <p className="creator-reveal__body">
                  If this made you smile, mission complete. If it made you cry — that's a perfect combo bonus.
                </p>
              </div>
            </section>
          )}

          <MemoryReveal />
          <JumpscareOverlay />
          <BedroomJumpscareOverlay />
          <PuzzleOverlay />
          <SpeechOverlay />
          <FinaleOverlay />
        </>
      )}
    </main>
  )
}

export default App
