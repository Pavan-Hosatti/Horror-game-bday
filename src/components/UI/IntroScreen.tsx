import { useExperienceStore } from '../../store'
import { startMysteryAtmosphere } from '../../managers/AudioManager'
import './IntroScreen.css'

export function IntroScreen() {
  const { startGame, setAudioEnabled } = useExperienceStore()

  const handleStart = () => {
    startMysteryAtmosphere()
    setAudioEnabled(true)
    startGame()
  }

  return (
    <div className="intro-screen">
      {/* animated background particles */}
      <div className="intro-bg" aria-hidden="true">
        {Array.from({ length: 30 }).map((_, i) => (
          <span key={i} className="intro-particle" style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 6}s`,
            animationDuration: `${6 + Math.random() * 6}s`,
            width: `${2 + Math.random() * 3}px`,
            height: `${2 + Math.random() * 3}px`,
            opacity: Math.random() * 0.6 + 0.2,
          }} />
        ))}
      </div>

      <div className="intro-card intro-card--wide">
        {/* top eyebrow */}
        <p className="intro-eyebrow">✦ A Birthday Surprise for Maa ✦</p>

        {/* main title */}
        <h1 className="intro-title">
          The Hidden<br />
          <span className="intro-title--gold">Memories</span>
        </h1>

        {/* divider */}
        <div className="intro-divider" aria-hidden="true" />

        {/* description — clear instructions */}
        <div className="intro-instructions">
          <p className="intro-welcome">Welcome, Maa! ❤️ Your child has hidden <strong>10 precious memories</strong> throughout our home. Find them all to unlock a special surprise!</p>
          
          <div className="intro-steps">
            <div className="intro-step">
              <span className="intro-step-num">1</span>
              <div>
                <strong>Move around</strong>
                <p>Use <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> keys or Arrow keys to walk in any direction.</p>
              </div>
            </div>
            <div className="intro-step">
              <span className="intro-step-num">2</span>
              <div>
                <strong>Look around</strong>
                <p>Click anywhere on the screen first, then move your mouse to look around freely.</p>
              </div>
            </div>
            <div className="intro-step">
              <span className="intro-step-num">3</span>
              <div>
                <strong>Find glowing diamonds</strong>
                <p>Walk towards the glowing golden diamonds to collect a memory. Each one reveals a special moment!</p>
              </div>
            </div>
            <div className="intro-step">
              <span className="intro-step-num">4</span>
              <div>
                <strong>Unlock doors</strong>
                <p>When you see a brown door, walk close to it and press the <kbd>E</kbd> key. Answer a simple question to unlock it!</p>
              </div>
            </div>
            <div className="intro-step">
              <span className="intro-step-num">5</span>
              <div>
                <strong>Open the gift!</strong>
                <p>After finding all 10 memories, walk to the Grand Hall and open your Birthday Gift Box! 🎁</p>
              </div>
            </div>
          </div>
        </div>

        {/* controls visual */}
        <div className="intro-controls">
          <div className="intro-control-item">
            <kbd>W A S D</kbd>
            <span>Walk Around</span>
          </div>
          <div className="intro-control-item">
            <kbd>🖱 Click Screen</kbd>
            <span>Look Around</span>
          </div>
          <div className="intro-control-item">
            <kbd>E Key</kbd>
            <span>Open Doors</span>
          </div>
          <div className="intro-control-item">
            <kbd>👆 Joystick</kbd>
            <span>Mobile Play</span>
          </div>
        </div>

        {/* Big clear CTA */}
        <button className="intro-cta" onClick={handleStart}>
          🎮 Begin the Journey
          <span className="intro-cta__arrow" aria-hidden="true">→</span>
        </button>

        <p className="intro-footer">Made with ❤️ for the world's best mother</p>
      </div>
    </div>
  )
}
