import { useEffect, useState } from 'react'

export function Preloader() {
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState(0) // 0=loading, 1=done

  useEffect(() => {
    // Smooth animated loading: 0→56 (1.5s), pause, 56→78 (0.8s), pause, 78→100 (0.6s)
    let frame: number
    let start = performance.now()
    
    const animate = (now: number) => {
      const elapsed = now - start
      let pct = 0

      if (elapsed < 1500) {
        // Phase 1: 0 → 56 over 1.5s
        pct = (elapsed / 1500) * 56
      } else if (elapsed < 2000) {
        // Pause at 56
        pct = 56
      } else if (elapsed < 2800) {
        // Phase 2: 56 → 78 over 0.8s
        pct = 56 + ((elapsed - 2000) / 800) * 22
      } else if (elapsed < 3200) {
        // Pause at 78
        pct = 78
      } else if (elapsed < 3800) {
        // Phase 3: 78 → 100 over 0.6s
        pct = 78 + ((elapsed - 3200) / 600) * 22
      } else {
        pct = 100
      }

      setProgress(Math.min(100, Math.round(pct)))
      
      if (pct < 100) {
        frame = requestAnimationFrame(animate)
      } else {
        setPhase(1)
      }
    }

    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <section className={`preloader ${phase === 1 ? 'preloader--done' : ''}`} aria-label="Loading experience">
      <p className="preloader__eyebrow">A Birthday Gift · Handcrafted with Love</p>

      <p className="preloader__text">
        This is for the woman<br />
        who <em>never stopped.</em>
      </p>

      <div className="preloader__track-wrap">
        <div className="preloader__track-row">
          <span className="preloader__label">Loading memories</span>
          <span className="preloader__percent">{progress}%</span>
        </div>
        <div className="preloader__line">
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>

      <p className="preloader__sub">Interactive 3D Experience</p>
    </section>
  )
}
