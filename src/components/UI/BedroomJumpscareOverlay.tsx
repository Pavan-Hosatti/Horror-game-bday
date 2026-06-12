import { useEffect, useState } from 'react'
import './BedroomJumpscareOverlay.css'

type ScareType = 'face' | 'crawl' | 'ghost'

export function BedroomJumpscareOverlay() {
  const [active, setActive] = useState(false)
  const [scareType, setScareType] = useState<ScareType>('face')
  const [audioRef] = useState(() => new Audio('/audio/horror-ambience.mp3'))

  useEffect(() => {
    const handleJumpscare = (event: Event) => {
      const customEvent = event as CustomEvent<{ scareType: ScareType }>
      const type = customEvent.detail?.scareType || 'face'
      
      setScareType(type)
      setActive(true)
      
      // Play horror audio LOUD
      audioRef.volume = 0.9
      audioRef.currentTime = 0
      audioRef.play().catch(err => console.warn('Audio playback failed:', err))
      
      // Flash duration based on scare type
      const duration = type === 'face' ? 4000 : type === 'crawl' ? 6000 : 5000
      setTimeout(() => {
        setActive(false)
        audioRef.pause()
      }, duration)
    }

    window.addEventListener('bedroom-jumpscare-triggered', handleJumpscare)
    return () => {
      window.removeEventListener('bedroom-jumpscare-triggered', handleJumpscare)
      audioRef.pause()
    }
  }, [audioRef])

  if (!active) return null

  // Different content for each scare type
  const getScareContent = () => {
    switch (scareType) {
      case 'face':
        return {
          image: 'https://media.giphy.com/media/l0HlvcRyVJeO8Gmju/giphy.gif', // Screaming face
          title: 'IT SEES YOU... 👁️',
          subtitle: 'Did you feel that cold breath?',
          className: 'scare-face-zoom'
        }
      case 'crawl':
        return {
          image: 'https://media.giphy.com/media/3o6Zt6fzS6qEbLhKWQ/giphy.gif', // Crawling creature
          title: 'SOMETHING IS UNDER THE BED...',
          subtitle: 'Those scratching sounds... it\'s coming closer!',
          className: 'scare-crawl-rise'
        }
      case 'ghost':
        return {
          image: 'https://media.giphy.com/media/xUOwGhOrYP0jP6iAy4/giphy.gif', // Standing ghost figure
          title: 'WHO IS STANDING THERE?!',
          subtitle: 'Turn around... TURN AROUND NOW!',
          className: 'scare-ghost-fade'
        }
    }
  }

  const content = getScareContent()

  return (
    <div className="bedroom-jumpscare-overlay">
      <div className="bedroom-jumpscare-flash" />
      
      {/* Scary image with type-specific animation */}
      <img 
        src={content.image}
        alt="Scary Entity" 
        className={`bedroom-jumpscare-image ${content.className}`}
      />
      
      <div className="bedroom-jumpscare-glitch">
        <h2 className="bedroom-jumpscare-text glitch-text">
          {content.title}
        </h2>
        <p className="bedroom-jumpscare-subtext">
          {content.subtitle}
        </p>
      </div>
      
      {/* Scary eyes in corners - more for face type */}
      {scareType === 'face' && (
        <>
          <div className="scary-eyes eyes-left">👁️👁️</div>
          <div className="scary-eyes eyes-right">👁️👁️</div>
          <div className="scary-eyes eyes-top">👁️👁️</div>
        </>
      )}
      
      {/* Blood drip effect for ghost */}
      {scareType === 'ghost' && (
        <div className="blood-drip">
          <div className="blood-drop" style={{ left: '20%', animationDelay: '0s' }} />
          <div className="blood-drop" style={{ left: '50%', animationDelay: '0.3s' }} />
          <div className="blood-drop" style={{ left: '80%', animationDelay: '0.6s' }} />
        </div>
      )}
      
      {/* Scratching sound text for crawl */}
      {scareType === 'crawl' && (
        <div className="scratch-marks">
          <div className="scratch" style={{ left: '10%', top: '20%' }}>|||</div>
          <div className="scratch" style={{ left: '85%', top: '30%' }}>|||</div>
          <div className="scratch" style={{ left: '30%', top: '70%' }}>|||</div>
          <div className="scratch" style={{ right: '15%', top: '60%' }}>|||</div>
        </div>
      )}
    </div>
  )
}
