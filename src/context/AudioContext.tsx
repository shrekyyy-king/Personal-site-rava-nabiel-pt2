import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { PLAYLIST } from '../data/playlist'
import type { TrackItem } from '../types/portfolio'

interface AudioContextValue {
  tracks: TrackItem[]
  currentIndex: number
  currentTrack: TrackItem
  isPlaying: boolean
  volume: number
  isPlayerExpanded: boolean
  isPlaygroundOpen: boolean
  togglePlay: () => void
  playTrack: (index: number) => void
  nextTrack: () => void
  prevTrack: () => void
  setVolume: (val: number) => void
  setPlayerExpanded: (open: boolean) => void
  setPlaygroundOpen: (open: boolean) => void
  getFrequencyData: () => Uint8Array
}

const AudioEngineContext = createContext<AudioContextValue | null>(null)

export function AudioProvider({ children }: { children: ReactNode }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolumeState] = useState(0.55)
  const [isPlayerExpanded, setPlayerExpanded] = useState(false)
  const [isPlaygroundOpen, setPlaygroundOpen] = useState(false)

  const webAudioRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const masterGainRef = useRef<GainNode | null>(null)
  const htmlAudioRef = useRef<HTMLAudioElement | null>(null)
  const mediaSourceConnectedRef = useRef(false)
  const synthTimerRef = useRef<number | null>(null)
  const dataArrayRef = useRef(new Uint8Array(64))

  const currentTrack = PLAYLIST[currentIndex] ?? PLAYLIST[0]

  const ensureAudioGraph = useCallback(() => {
    if (!webAudioRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      const ctx = new AudioCtx()
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 128
      analyser.smoothingTimeConstant = 0.82

      const gain = ctx.createGain()
      gain.gain.value = volume

      gain.connect(analyser)
      analyser.connect(ctx.destination)

      webAudioRef.current = ctx
      analyserRef.current = analyser
      masterGainRef.current = gain
      dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount)
    }

    if (webAudioRef.current.state === 'suspended') {
      void webAudioRef.current.resume()
    }
  }, [volume])

  const stopSynthLoop = useCallback(() => {
    if (synthTimerRef.current !== null) {
      window.clearInterval(synthTimerRef.current)
      synthTimerRef.current = null
    }
  }, [])

  const stopAllSources = useCallback(() => {
    stopSynthLoop()
    if (htmlAudioRef.current) {
      htmlAudioRef.current.pause()
    }
  }, [stopSynthLoop])

  const startSynthGroove = useCallback(
    (track: TrackItem) => {
      ensureAudioGraph()
      const ctx = webAudioRef.current
      const gain = masterGainRef.current
      if (!ctx || !gain) return

      stopSynthLoop()
      let step = 0
      const intervalMs = Math.round((60 / track.bpm) * 500)

      const triggerNote = () => {
        const now = ctx.currentTime
        const chord = track.synthChordHz
        const freq = chord[step % chord.length]

        // Warm atmospheric pad + sub pulse
        const osc = ctx.createOscillator()
        const noteGain = ctx.createGain()
        const filter = ctx.createBiquadFilter()

        osc.type = step % 2 === 0 ? 'triangle' : 'sine'
        osc.frequency.setValueAtTime(freq, now)

        filter.type = 'lowpass'
        filter.frequency.setValueAtTime(680, now)
        filter.frequency.exponentialRampToValueAtTime(220, now + 0.55)

        noteGain.gain.setValueAtTime(0.001, now)
        noteGain.gain.linearRampToValueAtTime(0.22, now + 0.04)
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65)

        osc.connect(filter)
        filter.connect(noteGain)
        noteGain.connect(gain)

        osc.start(now)
        osc.stop(now + 0.7)

        if (step % 4 === 0) {
          const kick = ctx.createOscillator()
          const kickGain = ctx.createGain()
          kick.type = 'sine'
          kick.frequency.setValueAtTime(110, now)
          kick.frequency.exponentialRampToValueAtTime(38, now + 0.16)
          kickGain.gain.setValueAtTime(0.32, now)
          kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18)
          kick.connect(kickGain)
          kickGain.connect(gain)
          kick.start(now)
          kick.stop(now + 0.2)
        }

        step += 1
      }

      triggerNote()
      synthTimerRef.current = window.setInterval(triggerNote, intervalMs)
    },
    [ensureAudioGraph, stopSynthLoop]
  )

  const startTrackPlayback = useCallback(
    (track: TrackItem) => {
      ensureAudioGraph()
      stopAllSources()

      if (track.audioUrl) {
        if (!htmlAudioRef.current) {
          htmlAudioRef.current = new Audio()
          htmlAudioRef.current.crossOrigin = 'anonymous'
          htmlAudioRef.current.loop = true
        }
        htmlAudioRef.current.src = track.audioUrl
        if (!mediaSourceConnectedRef.current && webAudioRef.current && masterGainRef.current) {
          const srcNode = webAudioRef.current.createMediaElementSource(htmlAudioRef.current)
          srcNode.connect(masterGainRef.current)
          mediaSourceConnectedRef.current = true
        }
        void htmlAudioRef.current.play().catch(() => {
          startSynthGroove(track)
        })
      } else {
        startSynthGroove(track)
      }
    },
    [ensureAudioGraph, startSynthGroove, stopAllSources]
  )

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      stopAllSources()
      setIsPlaying(false)
    } else {
      startTrackPlayback(currentTrack)
      setIsPlaying(true)
    }
  }, [currentTrack, isPlaying, startTrackPlayback, stopAllSources])

  const playTrack = useCallback(
    (index: number) => {
      const safeIndex = (index + PLAYLIST.length) % PLAYLIST.length
      setCurrentIndex(safeIndex)
      startTrackPlayback(PLAYLIST[safeIndex])
      setIsPlaying(true)
    },
    [startTrackPlayback]
  )

  const nextTrack = useCallback(() => {
    playTrack(currentIndex + 1)
  }, [currentIndex, playTrack])

  const prevTrack = useCallback(() => {
    playTrack(currentIndex - 1)
  }, [currentIndex, playTrack])

  const setVolume = useCallback((val: number) => {
    const clamped = Math.max(0, Math.min(1, val))
    setVolumeState(clamped)
    if (masterGainRef.current && webAudioRef.current) {
      masterGainRef.current.gain.setValueAtTime(clamped, webAudioRef.current.currentTime)
    }
  }, [])

  const getFrequencyData = useCallback(() => {
    if (analyserRef.current && isPlaying) {
      analyserRef.current.getByteFrequencyData(dataArrayRef.current)
    } else {
      dataArrayRef.current.fill(0)
    }
    return dataArrayRef.current
  }, [isPlaying])

  useEffect(() => {
    return () => {
      stopAllSources()
      if (webAudioRef.current) {
        void webAudioRef.current.close()
      }
    }
  }, [stopAllSources])

  return (
    <AudioEngineContext.Provider
      value={{
        tracks: PLAYLIST,
        currentIndex,
        currentTrack,
        isPlaying,
        volume,
        isPlayerExpanded,
        isPlaygroundOpen,
        togglePlay,
        playTrack,
        nextTrack,
        prevTrack,
        setVolume,
        setPlayerExpanded,
        setPlaygroundOpen,
        getFrequencyData,
      }}
    >
      {children}
    </AudioEngineContext.Provider>
  )
}

export function useAudio() {
  const ctx = useContext(AudioEngineContext)
  if (!ctx) throw new Error('useAudio must be used within AudioProvider')
  return ctx
}
