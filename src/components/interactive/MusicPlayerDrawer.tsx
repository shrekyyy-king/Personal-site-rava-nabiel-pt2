// src/components/interactive/MusicPlayerDrawer.tsx
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion'
import type { MotionValue, TargetAndTransition } from 'framer-motion'
import {
  ChevronUp,
  ExternalLink,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useAudio } from '../../context/AudioContext'
import { useLanguage } from '../../context/LanguageContext'
import type { LocalizedText } from '../../types/portfolio'

/* -------------------------------------------------------------------------- */
/*  Kamus teks lokal (bilingual)                                              */
/* -------------------------------------------------------------------------- */

const TEXT = {
  nowPlaying: { id: 'Sedang Diputar', en: 'Now Playing' },
  playlist: { id: 'Daftar Putar', en: 'Playlist' },
  drawerTitle: { id: 'Pemutar Musik', en: 'Music Player' },
  miniPlayer: { id: 'Pemutar musik mini', en: 'Mini music player' },
  play: { id: 'Putar', en: 'Play' },
  pause: { id: 'Jeda', en: 'Pause' },
  next: { id: 'Lagu berikutnya', en: 'Next track' },
  prev: { id: 'Lagu sebelumnya', en: 'Previous track' },
  expand: { id: 'Buka pemutar musik', en: 'Open music player' },
  close: { id: 'Tutup pemutar musik', en: 'Close music player' },
  volume: { id: 'Volume', en: 'Volume' },
  mute: { id: 'Bisukan suara', en: 'Mute' },
  unmute: { id: 'Nyalakan suara', en: 'Unmute' },
  playTrack: { id: 'Putar lagu', en: 'Play track' },
  openLink: { id: 'Spotify / Buka', en: 'Spotify / Open' },
  openLinkAria: { id: 'Buka tautan eksternal untuk', en: 'Open external link for' },
  playground: { id: 'Audio Playground', en: 'Audio Playground' },
  playgroundAria: { id: 'Buka Audio Playground', en: 'Open Audio Playground' },
  visualizer: { id: 'Visualisasi spektrum audio', en: 'Audio spectrum visualizer' },
  turntable: { id: 'Piringan hitam', en: 'Vinyl turntable' },
} satisfies Record<string, LocalizedText>

/* -------------------------------------------------------------------------- */
/*  Konstanta tema                                                            */
/* -------------------------------------------------------------------------- */

const CRIMSON_DARK = '#3D0000'
const CRIMSON = '#950101'
const CRIMSON_BRIGHT = '#FF0000'

const BAR_COUNT = 40
const SOURCE_BINS = 40
const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'

/* -------------------------------------------------------------------------- */
/*  Hook kecil: media query                                                   */
/* -------------------------------------------------------------------------- */

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches,
  )

  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = (e: MediaQueryListEvent): void => setMatches(e.matches)
    setMatches(mql.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [query])

  return matches
}

/* -------------------------------------------------------------------------- */
/*  Vinyl (dipakai mini & besar, rotasi dibagi lewat MotionValue)             */
/* -------------------------------------------------------------------------- */

interface VinylProps {
  size: number
  rotation: MotionValue<number>
  isPlaying: boolean
  ariaLabel?: string
}

function Vinyl({ size, rotation, isPlaying, ariaLabel }: VinylProps) {
  return (
    <div
      className="relative shrink-0 rounded-full"
      style={{
        width: size,
        height: size,
        boxShadow: isPlaying
          ? `0 0 ${Math.round(size * 0.12)}px rgba(149,1,1,0.55), 0 0 0 1px rgba(255,255,255,0.08)`
          : '0 0 0 1px rgba(255,255,255,0.08)',
        transition: 'box-shadow 0.4s ease',
      }}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
    >
      {/* Piringan + groove + label (berputar) */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          rotate: rotation,
          background:
            'repeating-radial-gradient(circle at center, #000000 0px, #000000 2px, #171717 3px, #050505 4px)',
        }}
      >
        {/* Cincin groove terang tipis */}
        <div
          className="absolute rounded-full"
          style={{
            inset: '8%',
            border: '1px solid rgba(255,255,255,0.05)',
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            inset: '22%',
            border: '1px solid rgba(255,255,255,0.04)',
          }}
        />
        {/* Label tengah crimson */}
        <div
          className="absolute rounded-full"
          style={{
            width: '36%',
            height: '36%',
            left: '32%',
            top: '32%',
            background: `radial-gradient(circle at 35% 30%, ${CRIMSON_BRIGHT} 0%, ${CRIMSON} 55%, ${CRIMSON_DARK} 100%)`,
            border: `1px solid ${CRIMSON_DARK}`,
          }}
        >
          {/* Penanda agar putaran terlihat */}
          <span
            className="absolute rounded-full bg-neutral-300/80"
            style={{ width: '12%', height: '12%', left: '44%', top: '10%' }}
          />
          {/* Lubang spindle */}
          <span
            className="absolute rounded-full bg-black"
            style={{ width: '14%', height: '14%', left: '43%', top: '43%' }}
          />
        </div>
      </motion.div>
      {/* Kilau statis (tidak ikut berputar) */}
      <div
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          background:
            'conic-gradient(from 20deg, transparent 0deg, rgba(255,255,255,0.09) 30deg, transparent 70deg, transparent 180deg, rgba(255,255,255,0.07) 210deg, transparent 250deg)',
        }}
      />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Tonearm                                                                   */
/* -------------------------------------------------------------------------- */

interface TonearmProps {
  isPlaying: boolean
  reduceMotion: boolean
}

function Tonearm({ isPlaying, reduceMotion }: TonearmProps) {
  return (
    <>
      {/* Dasar tonearm */}
      <div
        className="absolute rounded-full border border-neutral-700 bg-neutral-900"
        style={{ right: 6, top: -2, width: 26, height: 26 }}
        aria-hidden="true"
      >
        <span className="absolute inset-[7px] rounded-full bg-neutral-600" />
      </div>
      {/* Lengan */}
      <motion.div
        className="absolute"
        style={{
          right: 16,
          top: 8,
          width: 6,
          height: 170,
          transformOrigin: '50% 6px',
        }}
        initial={false}
        animate={{ rotate: isPlaying ? 32 : 0 }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { type: 'spring', stiffness: 70, damping: 14, mass: 0.9 }
        }
        aria-hidden="true"
      >
        <span
          className="absolute left-0 top-0 h-full w-[6px] rounded-full"
          style={{
            background:
              'linear-gradient(90deg, #404040 0%, #a3a3a3 45%, #404040 100%)',
          }}
        />
        {/* Headshell */}
        <span
          className="absolute -left-[4px] rounded-[3px] border"
          style={{
            bottom: -6,
            width: 14,
            height: 24,
            background: CRIMSON,
            borderColor: CRIMSON_DARK,
            boxShadow: isPlaying ? '0 0 10px rgba(255,0,0,0.5)' : 'none',
          }}
        />
      </motion.div>
    </>
  )
}

/* -------------------------------------------------------------------------- */
/*  Equalizer mini (penanda track aktif)                                      */
/* -------------------------------------------------------------------------- */

interface EqualizerIconProps {
  isPlaying: boolean
  reduceMotion: boolean
}

function EqualizerIcon({ isPlaying, reduceMotion }: EqualizerIconProps) {
  const animated = isPlaying && !reduceMotion
  const staticHeights = ['40%', '85%', '60%']
  return (
    <span
      className="flex h-4 w-4 items-end justify-between gap-[2px]"
      aria-hidden="true"
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-sm bg-[#FF0000]"
          initial={false}
          animate={
            animated
              ? { height: ['30%', '100%', '45%', '85%', '30%'] }
              : { height: staticHeights[i] }
          }
          transition={
            animated
              ? { duration: 0.9 + i * 0.17, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.2 }
          }
        />
      ))}
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/*  Spectrum visualizer (canvas)                                              */
/* -------------------------------------------------------------------------- */

interface SpectrumVisualizerProps {
  getFrequencyData: () => Uint8Array
  reduceMotion: boolean
  label: string
}

function SpectrumVisualizer({
  getFrequencyData,
  reduceMotion,
  label,
}: SpectrumVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Simpan getter terbaru di ref (diperbarui tiap render) agar efek loop tidak restart.
  const getDataRef = useRef<() => Uint8Array>(getFrequencyData)
  getDataRef.current = getFrequencyData
  const reduceRef = useRef<boolean>(reduceMotion)
  reduceRef.current = reduceMotion

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    let rafId = 0
    const levels = new Float32Array(BAR_COUNT)

    const resize = (): void => {
      const rect = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      width = rect.width
      height = rect.height
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()

    let observer: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(resize)
      observer.observe(canvas)
    } else {
      window.addEventListener('resize', resize)
    }

    const draw = (now: number): void => {
      const data = getDataRef.current()
      let hasSignal = false
      for (let i = 0; i < SOURCE_BINS; i++) {
        if ((data[i] ?? 0) > 0) {
          hasSignal = true
          break
        }
      }

      const gap = 3
      const barWidth = Math.max(1, (width - gap * (BAR_COUNT - 1)) / BAR_COUNT)

      ctx.clearRect(0, 0, width, height)

      const gradient = ctx.createLinearGradient(0, height, 0, 0)
      gradient.addColorStop(0, CRIMSON_DARK)
      gradient.addColorStop(0.55, CRIMSON)
      gradient.addColorStop(1, CRIMSON_BRIGHT)
      ctx.fillStyle = gradient
      ctx.shadowColor = 'rgba(255,0,0,0.35)'
      ctx.shadowBlur = 6

      for (let i = 0; i < BAR_COUNT; i++) {
        // Petakan 40 bar ke bin 0..±40 (audio synth berenergi rendah).
        const bin = Math.min(SOURCE_BINS - 1, Math.floor((i / BAR_COUNT) * SOURCE_BINS))
        let target: number
        if (hasSignal) {
          const raw = (data[bin] ?? 0) / 255
          target = Math.min(1, Math.pow(raw, 0.8) * 1.35)
        } else if (reduceRef.current) {
          target = 0.07
        } else {
          // Bar idle yang bergoyang pelan
          target = 0.06 + 0.05 * (Math.sin(now / 650 + i * 0.55) + 1) * 0.5
        }

        levels[i] += (target - levels[i]) * 0.25
        const barHeight = Math.max(2, levels[i] * height)
        const x = i * (barWidth + gap)
        ctx.fillRect(x, height - barHeight, barWidth, barHeight)
      }

      ctx.shadowBlur = 0
      rafId = requestAnimationFrame(draw)
    }

    rafId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(rafId)
      if (observer) observer.disconnect()
      else window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      className="h-24 w-full rounded-md border border-white/10 bg-black"
    />
  )
}

/* -------------------------------------------------------------------------- */
/*  Komponen utama                                                            */
/* -------------------------------------------------------------------------- */

export default function MusicPlayerDrawer() {
  const {
    tracks,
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
  } = useAudio()
  const { t } = useLanguage()

  const reduceMotion = useReducedMotion() ?? false
  const isDesktop = useMediaQuery('(min-width: 768px)')

  const rotation = useMotionValue<number>(0)
  const dialogRef = useRef<HTMLDivElement>(null)
  const lastVolumeRef = useRef<number>(volume > 0 ? volume : 0.7)

  if (volume > 0) lastVolumeRef.current = volume

  // Putaran kontinu saat playing; saat paused berhenti di sudut terakhir (tidak reset).
  useAnimationFrame((_time, delta) => {
    if (!isPlaying || reduceMotion || isPlaygroundOpen) return
    rotation.set((rotation.get() + delta * 0.12) % 360)
  })

  const closeDrawer = useCallback((): void => {
    setPlayerExpanded(false)
  }, [setPlayerExpanded])

  // Esc, focus trap, fokus masuk, dan pengembalian fokus.
  useEffect(() => {
    if (!isPlayerExpanded) return

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const focusTimer = window.setTimeout(() => dialogRef.current?.focus(), 0)

    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeDrawer()
        return
      }
      if (e.key !== 'Tab') return
      const root = dialogRef.current
      if (!root) return
      const focusables = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement
      if (e.shiftKey && (active === first || active === root)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKeyDown)
      if (previouslyFocused && previouslyFocused.isConnected) previouslyFocused.focus()
    }
  }, [isPlayerExpanded, closeDrawer])

  const openPlayground = (): void => {
    setPlayerExpanded(false)
    setPlaygroundOpen(true)
  }

  const toggleMute = (): void => {
    setVolume(volume === 0 ? lastVolumeRef.current : 0)
  }

  const showMini = !isPlayerExpanded && !isPlaygroundOpen
  const volumePct = Math.round(volume * 100)

  // Animasi drawer: bottom sheet (mobile), panel samping (desktop), fade jika reduced motion.
  const hiddenState: TargetAndTransition = reduceMotion
    ? { opacity: 0 }
    : isDesktop
      ? { x: '100%', opacity: 1 }
      : { y: '100%', opacity: 1 }
  const shownState: TargetAndTransition = { x: 0, y: 0, opacity: 1 }

  return (
    <>
      {/* ------------------------------ Mini player ------------------------------ */}
      <AnimatePresence>
        {showMini && (
          <motion.div
            key="mini-player"
            role="region"
            aria-label={t(TEXT.miniPlayer)}
            className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-full border border-[#950101]/50 bg-black/90 py-1.5 pl-1.5 pr-2 backdrop-blur-md"
            style={{
              width: 'min(17.5rem, calc(100vw - 10.5rem))',
              boxShadow: '0 0 22px rgba(149,1,1,0.3)',
            }}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: reduceMotion ? 0.15 : 0.3 }}
          >
            <Vinyl size={40} rotation={rotation} isPlaying={isPlaying} />

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-neutral-100">
                {currentTrack.title}
              </p>
              <p className="truncate text-xs text-neutral-400">{currentTrack.artist}</p>
            </div>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? t(TEXT.pause) : t(TEXT.play)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#950101] bg-[#3D0000] text-neutral-100 transition-colors hover:bg-[#950101] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0000]"
            >
              {isPlaying ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => setPlayerExpanded(true)}
              aria-label={t(TEXT.expand)}
              aria-haspopup="dialog"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-neutral-300 transition-colors hover:border-[#950101] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0000]"
            >
              <ChevronUp size={18} aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ------------------------------ Drawer expanded ------------------------------ */}
      <AnimatePresence>
        {isPlayerExpanded && (
          <motion.div
            key="drawer-backdrop"
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0.1 : 0.25 }}
            onClick={closeDrawer}
            aria-hidden="true"
          />
        )}
        {isPlayerExpanded && (
          <motion.div
            key="drawer-panel"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={t(TEXT.drawerTitle)}
            tabIndex={-1}
            className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-[#950101]/50 bg-black text-neutral-100 focus:outline-none md:inset-x-auto md:bottom-0 md:right-0 md:top-0 md:h-full md:max-h-none md:w-full md:max-w-md md:rounded-l-2xl md:rounded-t-none md:border-l md:border-t-0"
            style={{ boxShadow: '0 0 40px rgba(149,1,1,0.35)' }}
            initial={hiddenState}
            animate={shownState}
            exit={hiddenState}
            transition={
              reduceMotion
                ? { duration: 0.15 }
                : { type: 'spring', stiffness: 300, damping: 32 }
            }
          >
            {/* Header */}
            <div className="sticky top-0 z-10 border-b border-white/10 bg-black/95 px-5 pb-3 pt-3 backdrop-blur">
              <div
                className="mx-auto mb-3 h-1 w-10 rounded-full bg-neutral-700 md:hidden"
                aria-hidden="true"
              />
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-[#FF0000]">{t(TEXT.nowPlaying)}</p>
                  <h2 className="truncate text-base font-semibold text-neutral-50">
                    {currentTrack.title}
                  </h2>
                  <p className="truncate text-xs text-neutral-400">{currentTrack.artist}</p>
                </div>
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label={t(TEXT.close)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-neutral-300 transition-colors hover:border-[#950101] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0000]"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="space-y-6 px-5 pb-8 pt-5">
              {/* Turntable */}
              <div
                className="relative mx-auto"
                style={{ width: 300, height: 232, maxWidth: '100%' }}
              >
                <div className="absolute left-0 top-0">
                  <Vinyl
                    size={224}
                    rotation={rotation}
                    isPlaying={isPlaying}
                    ariaLabel={t(TEXT.turntable)}
                  />
                </div>
                <Tonearm isPlaying={isPlaying} reduceMotion={reduceMotion} />
              </div>

              {/* Spectrum */}
              <SpectrumVisualizer
                getFrequencyData={getFrequencyData}
                reduceMotion={reduceMotion}
                label={t(TEXT.visualizer)}
              />

              {/* Kontrol */}
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-5">
                  <button
                    type="button"
                    onClick={prevTrack}
                    aria-label={t(TEXT.prev)}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-neutral-200 transition-colors hover:border-[#950101] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0000]"
                  >
                    <SkipBack size={20} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? t(TEXT.pause) : t(TEXT.play)}
                    className="flex h-16 w-16 items-center justify-center rounded-full border border-[#FF0000]/60 bg-[#950101] text-white transition-colors hover:bg-[#FF0000] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0000] focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                    style={{ boxShadow: '0 0 24px rgba(255,0,0,0.35)' }}
                  >
                    {isPlaying ? (
                      <Pause size={28} aria-hidden="true" />
                    ) : (
                      <Play size={28} className="translate-x-[1px]" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={nextTrack}
                    aria-label={t(TEXT.next)}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-neutral-200 transition-colors hover:border-[#950101] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0000]"
                  >
                    <SkipForward size={20} aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={volume === 0 ? t(TEXT.unmute) : t(TEXT.mute)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-neutral-300 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0000]"
                  >
                    {volume === 0 ? (
                      <VolumeX size={20} aria-hidden="true" />
                    ) : (
                      <Volume2 size={20} aria-hidden="true" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    aria-label={t(TEXT.volume)}
                    aria-valuetext={`${volumePct}%`}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0000] focus-visible:ring-offset-2 focus-visible:ring-offset-black [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[#FF0000] [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-[#FF0000] [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(255,0,0,0.6)]"
                    style={{
                      background: `linear-gradient(to right, ${CRIMSON} ${volumePct}%, #262626 ${volumePct}%)`,
                    }}
                  />
                  <span className="w-9 shrink-0 text-right text-xs tabular-nums text-neutral-400">
                    {volumePct}%
                  </span>
                </div>
              </div>

              {/* Daftar track */}
              <section aria-label={t(TEXT.playlist)}>
                <h3 className="mb-2 text-sm font-medium text-neutral-300">
                  {t(TEXT.playlist)}
                </h3>
                <ul className="space-y-2">
                  {tracks.map((track, index) => {
                    const active = index === currentIndex
                    return (
                      <li
                        key={track.id}
                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 transition-colors ${
                          active
                            ? 'border-[#950101] bg-[#3D0000]/40'
                            : 'border-white/10 bg-neutral-950 hover:border-white/25'
                        }`}
                        style={active ? { boxShadow: '0 0 14px rgba(149,1,1,0.25)' } : undefined}
                      >
                        <button
                          type="button"
                          onClick={() => playTrack(index)}
                          aria-label={`${t(TEXT.playTrack)}: ${track.title}`}
                          aria-current={active ? 'true' : undefined}
                          className="flex min-w-0 flex-1 items-center gap-3 rounded text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0000]"
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center text-xs text-neutral-500">
                            {active ? (
                              <EqualizerIcon isPlaying={isPlaying} reduceMotion={reduceMotion} />
                            ) : (
                              index + 1
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span
                              className={`block truncate text-sm ${
                                active ? 'font-semibold text-white' : 'text-neutral-200'
                              }`}
                            >
                              {track.title}
                            </span>
                            <span className="block truncate text-xs text-neutral-500">
                              {t(track.mood)}
                            </span>
                          </span>
                          <span className="shrink-0 text-xs tabular-nums text-neutral-400">
                            {track.durationLabel}
                          </span>
                        </button>
                        {track.externalUrl && (
                          <a
                            href={track.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${t(TEXT.openLinkAria)} ${track.title}`}
                            className="inline-flex shrink-0 items-center gap-1 rounded border border-white/15 px-2 py-1 text-[11px] text-neutral-300 transition-colors hover:border-[#950101] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0000]"
                          >
                            {t(TEXT.openLink)}
                            <ExternalLink size={11} aria-hidden="true" />
                          </a>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </section>

              {/* Audio Playground */}
              <button
                type="button"
                onClick={openPlayground}
                aria-label={t(TEXT.playgroundAria)}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#950101] bg-[#3D0000]/50 px-4 py-3 text-sm font-medium text-neutral-100 transition-colors hover:bg-[#950101] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0000]"
              >
                <SlidersHorizontal size={16} aria-hidden="true" />
                {t(TEXT.playground)}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
