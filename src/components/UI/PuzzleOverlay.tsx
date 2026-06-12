import { useState, useEffect } from 'react'
import { useExperienceStore } from '../../store'
import { playDoorUnlockSound } from '../../managers/AudioManager'
import './PuzzleOverlay.css'

export function PuzzleOverlay() {
  const activePuzzle = useExperienceStore((state) => state.activePuzzle)
  const setActivePuzzle = useExperienceStore((state) => state.setActivePuzzle)
  const unlockDoor = useExperienceStore((state) => state.unlockDoor)
  const [inputValue, setInputValue] = useState('')
  const [error, setError] = useState(false)

  useEffect(() => {
    setInputValue('')
    setError(false)
  }, [activePuzzle])

  const handleClose = () => {
    console.log('Closing puzzle modal')
    setActivePuzzle(null)
  }

  // Handle ESC key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activePuzzle) {
        handleClose()
      }
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [activePuzzle])

  if (!activePuzzle) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    console.log('Submit clicked, input value:', inputValue)
    
    // Accept any non-empty answer
    if (inputValue.trim().length > 0) {
      console.log('Unlocking door:', activePuzzle.id)
      playDoorUnlockSound()
      unlockDoor(activePuzzle.id)
      // IMMEDIATELY close the modal!
      handleClose()
    } else {
      console.log('No input, showing error')
      setError(true)
      setTimeout(() => setError(false), 2000)
    }
  }

  const handleButtonClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    console.log('Button clicked directly, input value:', inputValue)
    
    if (inputValue.trim().length > 0) {
      console.log('Unlocking door:', activePuzzle.id)
      playDoorUnlockSound()
      unlockDoor(activePuzzle.id)
      // IMMEDIATELY close the modal!
      handleClose()
    } else {
      console.log('No input, showing error')
      setError(true)
      setTimeout(() => setError(false), 2000)
    }
  }

  return (
    <div 
      className="puzzle-overlay" 
      onClick={handleClose} 
      style={{ pointerEvents: 'auto', cursor: 'pointer' }}
    >
      <div 
        className={`puzzle-modal ${error ? 'error-shake' : ''}`} 
        onClick={e => e.stopPropagation()} 
        style={{ pointerEvents: 'auto', cursor: 'default' }}
      >
        <button 
          className="puzzle-close-btn" 
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            console.log('X button clicked')
            handleClose()
          }}
          type="button"
          style={{ pointerEvents: 'auto', cursor: 'pointer', zIndex: 1000 }}
        >
          ✕
        </button>
        <h2 className="puzzle-title">🔒 A Challenge Appears!</h2>
        <p className="puzzle-question">{activePuzzle.question}</p>
        
        <form onSubmit={handleSubmit} className="puzzle-form">
          <input 
            type="text" 
            autoFocus
            className="puzzle-input"
            value={inputValue}
            onChange={(e) => {
              console.log('Input changed:', e.target.value)
              setInputValue(e.target.value)
            }}
            placeholder="Type your answer here..."
          />
          <button 
            type="button"
            className="puzzle-submit-btn"
            onClick={handleButtonClick}
            onMouseDown={handleButtonClick}
            style={{ 
              pointerEvents: 'auto', 
              cursor: 'pointer',
              position: 'relative',
              zIndex: 9999
            }}
          >
            Unlock Door 🔓
          </button>
        </form>
        
        {error && <p className="puzzle-error">Please type something to unlock!</p>}
        
        <p style={{ marginTop: '1rem', fontSize: '0.85rem', color: '#888' }}>
          (Or click outside / press ESC to close)
        </p>
      </div>
    </div>
  )
}
