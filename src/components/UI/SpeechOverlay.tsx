import { useEffect, useRef, useState } from 'react'
import { useExperienceStore } from '../../store'
import { playBirthdayAudio } from '../../managers/AudioManager'
import './SpeechOverlay.css'

export function SpeechOverlay() {
  const speechPromptActive = useExperienceStore((state) => state.speechPromptActive)
  const setSpeechPromptActive = useExperienceStore((state) => state.setSpeechPromptActive)
  const setGiftOpened = useExperienceStore((state) => state.setGiftOpened)

  const [volume, setVolume] = useState(0)
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [micError, setMicError] = useState(false)

  const audioCtxRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const micStreamRef = useRef<MediaStream | null>(null)
  const recognitionRef = useRef<any>(null)
  const animationFrameRef = useRef<number | null>(null)

  const handleSuccess = () => {
    // Stop mic stream
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop())
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
    }
    if (recognitionRef.current) {
      recognitionRef.current.onend = null
      recognitionRef.current.stop()
    }

    setSpeechPromptActive(false)
    setGiftOpened(true)
    // ONLY play birthday audio - NO synthesized music!
    playBirthdayAudio()
  }

  useEffect(() => {
    if (!speechPromptActive) return

    // Setup speech recognition if available
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition()
      recognition.continuous = true
      recognition.interimResults = true
      recognition.lang = 'en-US'

      recognition.onresult = (event: any) => {
        let currentTranscript = ''
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          currentTranscript += event.results[i][0].transcript
        }
        setTranscript(currentTranscript)
        
        const text = currentTranscript.toLowerCase()
        // More flexible detection - accept anything she says!
        if (text.includes('beautiful') || text.includes('i am') || text.includes('love') || text.length > 5) {
          handleSuccess()
        }
      }

      recognition.onend = () => {
        if (speechPromptActive && listening) {
          try {
            recognition.start()
          } catch (e) {}
        }
      }

      recognitionRef.current = recognition
      try {
        recognition.start()
        setListening(true)
      } catch (e) {
        console.warn('Speech recognition start failed:', e)
      }
    }

    // Setup microphone loudness analyser (for scream detection)
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then((stream) => {
        micStreamRef.current = stream
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
        const audioContext = new AudioCtx()
        audioCtxRef.current = audioContext
        const source = audioContext.createMediaStreamSource(stream)
        const analyser = audioContext.createAnalyser()
        analyser.fftSize = 256
        source.connect(analyser)
        analyserRef.current = analyser

        const bufferLength = analyser.frequencyBinCount
        const dataArray = new Uint8Array(bufferLength)

        const checkVolume = () => {
          if (!analyserRef.current) return
          analyserRef.current.getByteFrequencyData(dataArray)
          
          let sum = 0
          for (let i = 0; i < bufferLength; i++) {
            sum += dataArray[i]
          }
          const average = sum / bufferLength
          const normalizedVol = Math.min(100, Math.round((average / 255) * 150))
          setVolume(normalizedVol)

          // Scream threshold - more sensitive
          if (normalizedVol > 60) {
            handleSuccess()
            return
          }

          animationFrameRef.current = requestAnimationFrame(checkVolume)
        }
        checkVolume()
      })
      .catch((err) => {
        console.warn('Microphone access denied or not available:', err)
        setMicError(true)
      })

    return () => {
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach((track) => track.stop())
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      if (recognitionRef.current) {
        recognitionRef.current.onend = null
        try {
          recognitionRef.current.stop()
        } catch (e) {}
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close()
      }
    }
  }, [speechPromptActive])

  if (!speechPromptActive) return null

  return (
    <div className="speech-overlay">
      <div className="speech-card">
        <h2 className="speech-title">🎉 Final Question!</h2>
        <p className="speech-instruction">
          Maa, before we open the gift, answer this:
        </p>
        
        <div className="speech-phrase">
          "Who is the most beautiful woman in the world?" 💃✨
        </div>
        
        <p className="speech-subtext">
          (Say YOUR name out loud, or just say "ME!")
        </p>

        <div className="mic-container">
          <div className={`mic-glow ${volume > 40 ? 'scream-active' : ''}`}>
            <span className="mic-icon">🎙️</span>
          </div>
          <p className="mic-status">
            {micError ? 'Mic access blocked. Please use the manual button below!' : 'Listening for your voice or scream...'}
          </p>
        </div>

        {!micError && (
          <div className="volume-meter-wrapper">
            <span className="volume-label">Volume Level:</span>
            <div className="volume-track">
              <div 
                className="volume-bar" 
                style={{ 
                  width: `${volume}%`,
                  background: volume > 70 ? '#ff5252' : volume > 40 ? '#ffb142' : '#2ed573'
                }} 
              />
            </div>
            {volume > 70 && <span className="scream-alert">SCREAM DETECTED! ⚡</span>}
          </div>
        )}

        {transcript && (
          <div className="transcript-box">
            <span className="transcript-label">We heard:</span> "{transcript}"
          </div>
        )}

        <div className="button-group">
          <button 
            type="button" 
            className="bypass-btn"
            onClick={handleSuccess}
          >
            🌟 Bypass / Force Open Gift Box
          </button>
        </div>
      </div>
    </div>
  )
}
