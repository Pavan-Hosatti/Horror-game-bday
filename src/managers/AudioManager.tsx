import { useState, useEffect } from 'react'
import { useExperienceStore } from '../store'

// Module-level reference
export let globalAudioContext: AudioContext | null = null
let horrorAmbienceAudio: HTMLAudioElement | null = null
let footstepIntervalId: ReturnType<typeof setTimeout> | null = null
let birthdayAudio: HTMLAudioElement | null = null

/**
 * Play horror ambience audio in background (low volume, continuous loop)
 */
export function startHorrorAmbience() {
  if (horrorAmbienceAudio) return // Already playing
  
  try {
    horrorAmbienceAudio = new Audio('/audio/horror-ambience.mp3')
    horrorAmbienceAudio.loop = true
    horrorAmbienceAudio.volume = 0.15 // Low volume so it's atmospheric
    
    // Add a small delay to avoid interruption
    setTimeout(() => {
      if (horrorAmbienceAudio) {
        horrorAmbienceAudio.play().catch(err => {
          console.warn('Horror audio playback failed (this is OK, will try again):', err)
          // Try again after user interaction
          const playOnClick = () => {
            if (horrorAmbienceAudio) {
              horrorAmbienceAudio.play().catch(() => {})
              document.removeEventListener('click', playOnClick)
            }
          }
          document.addEventListener('click', playOnClick, { once: true })
        })
      }
    }, 1000)
    
    console.log('👻 Horror ambience started')
  } catch (err) {
    console.warn('Horror audio setup failed:', err)
  }
}

/**
 * Start random footstep sounds every 8-15 seconds
 */
export function startRandomFootsteps() {
  if (footstepIntervalId) return // Already running
  
  const scheduleNextFootstep = () => {
    const delay = 8000 + Math.random() * 7000 // 8-15 seconds
    footstepIntervalId = setTimeout(() => {
      triggerFootstepSound()
      scheduleNextFootstep()
    }, delay)
  }
  
  scheduleNextFootstep()
  console.log('👣 Random footsteps started')
}

/**
 * Stop horror ambience
 */
export function stopHorrorAmbience() {
  if (horrorAmbienceAudio) {
    horrorAmbienceAudio.pause()
    horrorAmbienceAudio = null
  }
  if (footstepIntervalId) {
    clearTimeout(footstepIntervalId)
    footstepIntervalId = null
  }
}

/**
 * Play birthday audio when gift unwraps (LOWER VOLUME!)
 */
export function playBirthdayAudio() {
  try {
    birthdayAudio = new Audio('/audio/birthday-song.mp3')
    birthdayAudio.volume = 0.4 // Much lower volume!
    birthdayAudio.play().catch(err => console.warn('Birthday audio failed:', err))
    console.log('🎂 Birthday audio playing!')
  } catch (err) {
    console.warn('Birthday audio setup failed:', err)
  }
}

/**
 * Web Audio API synthesized mystery atmosphere
 * Starts LOUD and clear so player always hears it
 */
export function startMysteryAtmosphere() {
  if (globalAudioContext) return

  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
    const ctx = new AudioContextClass()
    globalAudioContext = ctx

    // Force resume on any user interaction
    const resumeAudio = () => {
      if (globalAudioContext && globalAudioContext.state === 'suspended') {
        globalAudioContext.resume()
      }
    }
    window.addEventListener('click', resumeAudio)
    window.addEventListener('keydown', resumeAudio)
    window.addEventListener('touchstart', resumeAudio)
    ctx.resume()

    // ── Reverb ──
    const convolver = ctx.createConvolver()
    const reverbLen = ctx.sampleRate * 3
    const impulse = ctx.createBuffer(2, reverbLen, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const ch = impulse.getChannelData(c)
      for (let i = 0; i < reverbLen; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / reverbLen, 2.5)
      }
    }
    convolver.buffer = impulse

    // ── Master Gain — fade in from 0 to FULL volume ──
    const masterGain = ctx.createGain()
    masterGain.gain.setValueAtTime(0.01, ctx.currentTime)
    masterGain.gain.linearRampToValueAtTime(1.0, ctx.currentTime + 3) // LOUD fade-in

    // Dry path
    const dryGain = ctx.createGain()
    dryGain.gain.value = 0.7
    dryGain.connect(masterGain)

    // Wet path (reverb)
    const wetGain = ctx.createGain()
    wetGain.gain.value = 0.4
    convolver.connect(wetGain)
    wetGain.connect(masterGain)

    masterGain.connect(ctx.destination)

    const createDrone = (freq: number, gain: number, type: OscillatorType = 'sine') => {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = type
      osc.frequency.value = freq
      g.gain.value = gain
      osc.connect(g)
      g.connect(convolver) // wet
      g.connect(dryGain)   // dry
      osc.start()
    }

    // Mystery: D-minor atmosphere — spooky and curious
    createDrone(36.7,  0.25, 'triangle')  // D1 sub bass
    createDrone(55.0,  0.18)              // A1
    createDrone(73.4,  0.12)              // D2
    createDrone(87.3,  0.10)              // F2
    createDrone(130.8, 0.08)              // C3 – eerie

    // Slow LFO tremolo for unease
    const lfo = ctx.createOscillator()
    const lfoGain = ctx.createGain()
    lfo.frequency.value = 0.06
    lfoGain.gain.value = 0.06
    lfo.connect(lfoGain)
    lfoGain.connect(masterGain.gain)
    lfo.start()

    // Add a second higher-pitched layer for more "curious" mood
    const curiosityOsc = ctx.createOscillator()
    curiosityOsc.type = 'sine'
    curiosityOsc.frequency.value = 220 // A3
    const curiosityGain = ctx.createGain()
    curiosityGain.gain.value = 0.0
    curiosityOsc.connect(curiosityGain)
    curiosityGain.connect(dryGain)
    curiosityOsc.start()

    // Slowly modulate curiosity layer in and out
    const modOsc = ctx.createOscillator()
    modOsc.frequency.value = 0.03 // very slow
    const modGain = ctx.createGain()
    modGain.gain.value = 0.04
    modOsc.connect(modGain)
    modGain.connect(curiosityGain.gain)
    modOsc.start()

    console.log('🎵 Mystery atmosphere started')

  } catch (err) {
    console.warn('Audio Context failed to start', err)
  }
}

/**
 * Jumpscare sound — loud and startling
 */
export function triggerJumpscareSound() {
  if (!globalAudioContext) return
  if (globalAudioContext.state === 'suspended') globalAudioContext.resume()

  const ctx = globalAudioContext
  const gain = ctx.createGain()
  gain.connect(ctx.destination)

  // Scream synth
  const osc1 = ctx.createOscillator()
  osc1.type = 'sawtooth'
  osc1.frequency.setValueAtTime(900, ctx.currentTime)
  osc1.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 5)

  const osc2 = ctx.createOscillator()
  osc2.type = 'square'
  osc2.frequency.setValueAtTime(750, ctx.currentTime)
  osc2.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 5)

  // Sub rumble
  const subOsc = ctx.createOscillator()
  subOsc.type = 'sawtooth'
  subOsc.frequency.setValueAtTime(50, ctx.currentTime)
  subOsc.frequency.linearRampToValueAtTime(30, ctx.currentTime + 5)

  // White noise burst
  const bufferSize = ctx.sampleRate * 5
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const output = noiseBuffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1
  }
  const noise = ctx.createBufferSource()
  noise.buffer = noiseBuffer

  osc1.connect(gain)
  osc2.connect(gain)
  subOsc.connect(gain)
  noise.connect(gain)

  gain.gain.setValueAtTime(1.5, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 5.5)

  osc1.start()
  osc2.start()
  subOsc.start()
  noise.start()

  osc1.stop(ctx.currentTime + 6)
  osc2.stop(ctx.currentTime + 6)
  subOsc.stop(ctx.currentTime + 6)
  noise.stop(ctx.currentTime + 6)
}

/**
 * Footstep sound — LOUD and punchy, clearly audible
 */
export function triggerFootstepSound() {
  if (!globalAudioContext) return
  if (globalAudioContext.state === 'suspended') globalAudioContext.resume()

  const ctx = globalAudioContext

  // Output gain — LOUD
  const gainNode = ctx.createGain()
  gainNode.gain.setValueAtTime(1.0, ctx.currentTime)
  gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2)
  gainNode.connect(ctx.destination)

  // Low-pass filter for thump feel
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(350, ctx.currentTime)
  filter.Q.setValueAtTime(1.5, ctx.currentTime)
  filter.connect(gainNode)

  // Thump oscillator
  const osc = ctx.createOscillator()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(80, ctx.currentTime)
  osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.12)

  const oscGain = ctx.createGain()
  oscGain.gain.setValueAtTime(0.5, ctx.currentTime)
  oscGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15)

  osc.connect(oscGain)
  oscGain.connect(filter)

  // Noise crunch (shoe on floor)
  const bufferSize = Math.floor(ctx.sampleRate * 0.1)
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const noiseData = noiseBuffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    noiseData[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize)
  }
  const noise = ctx.createBufferSource()
  noise.buffer = noiseBuffer

  const noiseGain = ctx.createGain()
  noiseGain.gain.setValueAtTime(0.15, ctx.currentTime)
  noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1)

  noise.connect(noiseGain)
  noiseGain.connect(filter)

  osc.start(ctx.currentTime)
  noise.start(ctx.currentTime)
  osc.stop(ctx.currentTime + 0.2)
  noise.stop(ctx.currentTime + 0.15)
}

/**
 * Happy Birthday melody — music box style, cheerful
 */
export function playHappyBirthdaySong() {
  if (!globalAudioContext) return
  const ctx = globalAudioContext
  if (ctx.state === 'suspended') ctx.resume()

  const now = ctx.currentTime

  // Happy Birthday notes (C major)
  const notes = [
    { freq: 261.63, dur: 0.375, time: 0 },
    { freq: 261.63, dur: 0.125, time: 0.375 },
    { freq: 293.66, dur: 0.5, time: 0.5 },
    { freq: 261.63, dur: 0.5, time: 1.0 },
    { freq: 349.23, dur: 0.5, time: 1.5 },
    { freq: 329.63, dur: 1.0, time: 2.0 },

    { freq: 261.63, dur: 0.375, time: 3.25 },
    { freq: 261.63, dur: 0.125, time: 3.625 },
    { freq: 293.66, dur: 0.5, time: 3.75 },
    { freq: 261.63, dur: 0.5, time: 4.25 },
    { freq: 392.00, dur: 0.5, time: 4.75 },
    { freq: 349.23, dur: 1.0, time: 5.25 },

    { freq: 261.63, dur: 0.375, time: 6.5 },
    { freq: 261.63, dur: 0.125, time: 6.875 },
    { freq: 523.25, dur: 0.5, time: 7.0 },
    { freq: 440.00, dur: 0.5, time: 7.5 },
    { freq: 349.23, dur: 0.5, time: 8.0 },
    { freq: 329.63, dur: 0.5, time: 8.5 },
    { freq: 293.66, dur: 1.0, time: 9.0 },

    { freq: 466.16, dur: 0.375, time: 10.25 },
    { freq: 466.16, dur: 0.125, time: 10.625 },
    { freq: 440.00, dur: 0.5, time: 10.75 },
    { freq: 349.23, dur: 0.5, time: 11.25 },
    { freq: 392.00, dur: 0.5, time: 11.75 },
    { freq: 349.23, dur: 1.25, time: 12.25 }
  ]

  notes.forEach((note) => {
    const osc1 = ctx.createOscillator()
    const osc2 = ctx.createOscillator()
    const noteGain = ctx.createGain()
    const filter = ctx.createBiquadFilter()

    osc1.type = 'triangle'
    osc1.frequency.setValueAtTime(note.freq, now + note.time)

    osc2.type = 'sine'
    osc2.frequency.setValueAtTime(note.freq * 1.5, now + note.time)

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(1200, now + note.time)
    filter.frequency.exponentialRampToValueAtTime(400, now + note.time + note.dur)

    noteGain.gain.setValueAtTime(0, now + note.time)
    noteGain.gain.linearRampToValueAtTime(0.35, now + note.time + 0.04)
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + note.time + note.dur)

    osc1.connect(noteGain)
    osc2.connect(noteGain)
    noteGain.connect(filter)
    filter.connect(ctx.destination)

    osc1.start(now + note.time)
    osc2.start(now + note.time)
    osc1.stop(now + note.time + note.dur + 0.1)
    osc2.stop(now + note.time + note.dur + 0.1)
  })
}

/**
 * Memory collection chime — sparkly sound when you find a memory
 */
export function playMemoryCollectSound() {
  if (!globalAudioContext) return
  if (globalAudioContext.state === 'suspended') globalAudioContext.resume()

  const ctx = globalAudioContext
  const now = ctx.currentTime

  // Sparkle arpeggio: C5, E5, G5, C6
  const sparkleNotes = [523.25, 659.25, 783.99, 1046.5]
  sparkleNotes.forEach((freq, i) => {
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = freq

    const g = ctx.createGain()
    g.gain.setValueAtTime(0, now + i * 0.08)
    g.gain.linearRampToValueAtTime(0.3, now + i * 0.08 + 0.02)
    g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.4)

    osc.connect(g)
    g.connect(ctx.destination)
    osc.start(now + i * 0.08)
    osc.stop(now + i * 0.08 + 0.5)
  })
}

/**
 * Door unlock sound — heavy creak
 */
export function playDoorUnlockSound() {
  if (!globalAudioContext) return
  if (globalAudioContext.state === 'suspended') globalAudioContext.resume()

  const ctx = globalAudioContext
  const now = ctx.currentTime

  // Low creak
  const osc = ctx.createOscillator()
  osc.type = 'sawtooth'
  osc.frequency.setValueAtTime(60, now)
  osc.frequency.linearRampToValueAtTime(120, now + 0.3)
  osc.frequency.linearRampToValueAtTime(50, now + 0.8)

  const g = ctx.createGain()
  g.gain.setValueAtTime(0, now)
  g.gain.linearRampToValueAtTime(0.3, now + 0.05)
  g.gain.exponentialRampToValueAtTime(0.001, now + 1.0)

  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 300

  osc.connect(g)
  g.connect(filter)
  filter.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 1.2)
}

export function AudioManager() {
  const audioEnabled = useExperienceStore((state) => state.audioEnabled)
  const [muted, setMuted] = useState(false)

  // Start horror ambience and footsteps when audio is enabled
  useEffect(() => {
    if (audioEnabled) {
      startHorrorAmbience()
      startRandomFootsteps()
    }
    return () => {
      stopHorrorAmbience()
    }
  }, [audioEnabled])

  if (!audioEnabled) return null

  return (
    <button
      className="audio-mute-btn"
      title={muted ? 'Unmute' : 'Mute'}
      onClick={() => {
        if (globalAudioContext) {
          if (muted) {
            globalAudioContext.resume()
          } else {
            globalAudioContext.suspend()
          }
          setMuted(!muted)
        }
      }}
      style={{
        position: 'fixed',
        bottom: '1rem',
        right: '1rem',
        zIndex: 100,
        background: 'rgba(0,0,0,0.6)',
        border: '1px solid rgba(255,218,121,0.4)',
        color: '#ffda79',
        borderRadius: '50%',
        width: '2.5rem',
        height: '2.5rem',
        cursor: 'pointer',
        fontSize: '1rem',
      }}
    >
      {muted ? '🔇' : '🔊'}
    </button>
  )
}
