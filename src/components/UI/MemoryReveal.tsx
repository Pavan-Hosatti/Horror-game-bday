import { useExperienceStore } from '../../store'
import { allAssets } from '../../utils/assetManifest'
import { useEffect, useState } from 'react'
import './MemoryReveal.css'

export function MemoryReveal() {
  const activeAssetId = useExperienceStore((state) => state.activeAsset)
  const setActiveAsset = useExperienceStore((state) => state.setActiveAsset)
  const [animIn, setAnimIn] = useState(false)

  const activeAsset = allAssets.find((a) => a.id === activeAssetId)

  // Animate in when opened
  useEffect(() => {
    if (activeAssetId) {
      setAnimIn(false)
      requestAnimationFrame(() => setAnimIn(true))

      // Exit pointer lock so user can click
      if (document.pointerLockElement) document.exitPointerLock()

      // Auto-dismiss after 10 seconds
      const timer = setTimeout(() => handleClose(), 10000)
      return () => clearTimeout(timer)
    }
  }, [activeAssetId])

  const handleClose = () => {
    setAnimIn(false)
    // Slight delay for fade-out animation then clear
    setTimeout(() => setActiveAsset(null), 250)
  }

  // Also handle ESC key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeAssetId) {
        handleClose()
      }
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [activeAssetId])

  if (!activeAssetId || !activeAsset) return null

  return (
    <div
      className={`memory-reveal-overlay ${animIn ? 'visible' : ''}`}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      style={{ pointerEvents: 'auto' }}
    >
      <div
        className="memory-reveal-container"
        onClick={(e) => e.stopPropagation()}
        style={{ pointerEvents: 'auto' }}
      >
        {/* Big obvious close button */}
        <button
          className="memory-close-btn"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            handleClose()
          }}
          onPointerDown={(e) => {
            e.preventDefault()
            e.stopPropagation()
            handleClose()
          }}
          aria-label="Close memory"
          type="button"
          style={{ pointerEvents: 'auto', cursor: 'pointer', zIndex: 1000 }}
        >
          ✕ Close
        </button>

        <div className="memory-media">
          {activeAsset.kind === 'video' ? (
            <video src={activeAsset.url} controls autoPlay loop playsInline preload="auto" className="memory-asset" />
          ) : (
            <img src={activeAsset.url} alt={activeAsset.label} className="memory-asset" />
          )}
        </div>

        <div className="memory-caption-container">
          <p className="memory-eyebrow">✦ Memory Unlocked ✦</p>
          <div className="memory-divider" />
          <h3 className="memory-title">{activeAsset.label}</h3>
          {activeAsset.caption && (
            <p className="memory-caption">{activeAsset.caption}</p>
          )}
        </div>

        <p className="memory-tap-hint">Tap anywhere outside • or this closes in 10s</p>
      </div>
    </div>
  )
}
