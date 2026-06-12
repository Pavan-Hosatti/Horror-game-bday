import { useEffect, useMemo, useState } from 'react'

interface NarrativeOverlayProps {
  text: string
  style: 'caption' | 'whisper' | 'title' | 'letter'
  position: 'bottom' | 'center' | 'top'
  duration: number
  delay: number
  pausePlayer: boolean
}

const revealText = (value: string) =>
  value.split('').map((character, index) => ({ character, index }))

export function NarrativeOverlay({ text, style, position, duration, delay }: NarrativeOverlayProps) {
  const letters = useMemo(() => revealText(text), [text])
  const [visibleCount, setVisibleCount] = useState(0)

  useEffect(() => {
    let index = 0
    const startTimer = window.setTimeout(() => {
      const interval = window.setInterval(() => {
        index += 1
        setVisibleCount(index)

        if (index >= letters.length) {
          window.clearInterval(interval)
        }
      }, 40)

      window.setTimeout(() => window.clearInterval(interval), duration)
    }, delay)

    return () => window.clearTimeout(startTimer)
  }, [delay, duration, letters.length])

  return (
    <div className={`narrative narrative--${style} narrative--${position}`}>
      <p>
        {letters.slice(0, visibleCount).map(({ character, index }) => (
          <span key={`${character}-${index}`}>{character}</span>
        ))}
      </p>
    </div>
  )
}
