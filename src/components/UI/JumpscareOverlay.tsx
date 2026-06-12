import { useEffect, useState } from 'react'
import { triggerJumpscareSound } from '../../managers/AudioManager'
import './JumpscareOverlay.css'

export function JumpscareOverlay() {
  const [active, setActive] = useState(false)

  useEffect(() => {
    const handleJumpscare = () => {
      setActive(true)
      triggerJumpscareSound()
      
      // Flash for 6.0 seconds then disappear
      setTimeout(() => {
        setActive(false)
      }, 6000)
    }

    window.addEventListener('jumpscare-triggered', handleJumpscare)
    return () => window.removeEventListener('jumpscare-triggered', handleJumpscare)
  }, [])

  if (!active) return null

  return (
    <div className="jumpscare-overlay">
      <img 
        src="https://media.giphy.com/media/l41YkxvU8c7J7Bba0/giphy.gif" 
        alt="Scary Ghost" 
        className="jumpscare-image" 
      />
      <div className="jumpscare-flash" />
      <h2 className="jumpscare-text">GOTCHA MAA! 😂 Keep looking!</h2>
    </div>
  )
}
