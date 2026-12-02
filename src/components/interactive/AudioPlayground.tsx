import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, SkipBack, SkipForward, X } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';
import { useLanguage } from '../../context/LanguageContext';

const TEXT = {
  dialog: { id: 'Taman bermain audio', en: 'Audio playground' },
  close: { id: 'Tutup taman bermain audio', en: 'Close audio playground' },
  prev: { id: 'Lagu sebelumnya', en: 'Previous track' },
  next: { id: 'Lagu berikutnya', en: 'Next track' },
  play: { id: 'Putar', en: 'Play' },
  pause: { id: 'Jeda', en: 'Pause' },
  hint: {
    id: 'Gerakkan kursor untuk berinteraksi',
    en: 'Move your cursor to interact',
  },
  hintPaused: {
    id: 'Tekan play untuk menghidupkan visual',
    en: 'Press play to bring the visuals alive',
  },
} as const;

const BINS = 64;
const WAVE_BINS = 24;
const HINT_MS = 4000;

const PARTICLE_COLORS: readonly string[] = [
  '#3D0000',
  '#950101',
  '#FF0000',
  '#FF0000',
  '#737373',
  '#a3a3a3',
  '#525252',
];

type RGB = readonly [number, number, number];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  rgb: RGB;
  phase: number;
}

interface PointerState {
  x: number;
  y: number;
  sx: number;
  sy: number;
  active: boolean;
  seen: boolean;
  vis: number;
}

interface WaveLayer {
  base: number;
  amp: number;
  freq: number;
  speed: number;
  phase: number;
}

const WAVES: readonly WaveLayer[] = [
  { base: -0.07, amp: 0.55, freq: 1.3, speed: 0.5, phase: 0 },
  { base: 0.0, amp: 0.8, freq: 1.8, speed: 0.8, phase: 1.7 },
  { base: 0.06, amp: 1, freq: 2.4, speed: 1.1, phase: 3.1 },
];

const hexToRgb = (hex: string): RGB => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const at = (arr: ArrayLike<number>, i: number): number => arr[i] ?? 0;
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const clamp = (v: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, v));

export default function AudioPlayground() {
  const {
    currentTrack,
    isPlaying,
    isPlaygroundOpen,
    togglePlay,
    nextTrack,
    prevTrack,
    setPlaygroundOpen,
    getFrequencyData,
  } = useAudio();
  const { t } = useLanguage();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const liveRef = useRef({ getFrequencyData, isPlaying });
  liveRef.current = { getFrequencyData, isPlaying };

  const pointerRef = useRef<PointerState>({
    x: 0,
    y: 0,
    sx: 0,
    sy: 0,
    active: false,
    seen: false,
    vis: 0,
  });

  const [showHint, setShowHint] = useState(false);

  // Scroll lock
  useEffect(() => {
    if (!isPlaygroundOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isPlaygroundOpen]);

  // Esc + initial focus
  useEffect(() => {
    if (!isPlaygroundOpen) return;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPlaygroundOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isPlaygroundOpen, setPlaygroundOpen]);

  // Hint fade
  useEffect(() => {
    if (!isPlaygroundOpen) {
      setShowHint(false);
      return;
    }
    setShowHint(true);
    const id = window.setTimeout(() => setShowHint(false), HINT_MS);
    return () => window.clearTimeout(id);
  }, [isPlaygroundOpen]);

  // Canvas loop
  useEffect(() => {
    if (!isPlaygroundOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const speed = reduced ? 0.35 : 1;
    const fadeAlpha = reduced ? 0.6 : 0.18;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let raf = 0;
    let last = performance.now();
    let t = 0;

    const smooth: number[] = new Array<number>(BINS).fill(0);
    const particles: Particle[] = [];
    const ptr = pointerRef.current;

    const targetCount = (): number => {
      if (reduced) return 30;
      return w < 768 ? 70 : 140;
    };

    const makeParticle = (): Particle => {
      const color = PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)] ?? '#FF0000';
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        r: 0.8 + Math.random() * 2.2,
        rgb: hexToRgb(color),
        phase: Math.random() * Math.PI * 2,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);

      const target = targetCount();
      while (particles.length < target) particles.push(makeParticle());
      if (particles.length > target) particles.length = target;
      for (const p of particles) {
        p.x = clamp(p.x, 0, w);
        p.y = clamp(p.y, 0, h);
      }
    };

    const onPointer = (e: PointerEvent) => {
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.active = true;
      if (!ptr.seen) {
        ptr.sx = e.clientX;
        ptr.sy = e.clientY;
        ptr.seen = true;
      }
    };
    const onRelease = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') ptr.active = false;
    };
    const onLeave = () => {
      ptr.active = false;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointer);
    window.addEventListener('pointerdown', onPointer);
    window.addEventListener('pointerup', onRelease);
    window.addEventListener('pointercancel', onRelease);
    document.documentElement.addEventListener('pointerleave', onLeave);

    const drawWave = (layer: WaveLayer, index: number, bass: number) => {
      const step = Math.max(8, w / 120);
      const n = Math.ceil(w / step) + 1;
      const xs: number[] = [];
      const ys: number[] = [];
      const baseY = h * (0.5 + layer.base);

      for (let j = 0; j < n; j++) {
        const x = Math.min(w, j * step);
        const xn = x / w;
        const env = Math.sin(Math.PI * xn);
        const u = Math.abs(xn * 2 - 1);
        const binPos = u * (WAVE_BINS - 1);
        const i0 = Math.floor(binPos);
        const i1 = Math.min(i0 + 1, WAVE_BINS - 1);
        const e = lerp(at(smooth, i0), at(smooth, i1), binPos - i0);
        const ampPx = (h * 0.03 + e * h * 0.22 * layer.amp) * env;
        const a = t * layer.speed + layer.phase;
        const y =
          baseY +
          Math.sin(xn * layer.freq * Math.PI * 2 + a) * ampPx +
          Math.sin(xn * 7 + a * 0.7) * ampPx * 0.25;
        xs.push(x);
        ys.push(y);
      }

      ctx.beginPath();
      ctx.moveTo(at(xs, 0), at(ys, 0));
      for (let j = 1; j < n - 1; j++) {
        const mx = (at(xs, j) + at(xs, j + 1)) / 2;
        const my = (at(ys, j) + at(ys, j + 1)) / 2;
        ctx.quadraticCurveTo(at(xs, j), at(ys, j), mx, my);
      }
      ctx.lineTo(at(xs, n - 1), at(ys, n - 1));

      if (index === 0) {
        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(140,140,140,0.16)';
        ctx.lineWidth = 1;
      } else if (index === 1) {
        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(149,1,1,0.32)';
        ctx.lineWidth = 1.5;
      } else {
        const g = ctx.createLinearGradient(0, 0, w, 0);
        g.addColorStop(0, '#3D0000');
        g.addColorStop(0.3, '#950101');
        g.addColorStop(0.5, '#FF0000');
        g.addColorStop(0.7, '#950101');
        g.addColorStop(1, '#3D0000');
        ctx.strokeStyle = g;
        ctx.globalAlpha = clamp(0.55 + bass * 0.45, 0, 1);
        ctx.lineWidth = 2;
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(now - last, 50);
      last = now;
      const k = (dt / 16.667) * speed;
      t += (dt / 1000) * speed;

      // Audio data
      const live = liveRef.current;
      const data = live.isPlaying ? live.getFrequencyData() : null;
      let sum = 0;
      if (data) {
        for (let i = 0; i < BINS; i++) sum += at(data, i);
      }
      const idle = data === null || sum === 0;

      for (let i = 0; i < BINS; i++) {
        const target = idle
          ? i < WAVE_BINS
            ? (0.1 + 0.06 * Math.sin(t * 0.9 + i * 0.45)) * (1 - i / 32)
            : 0
          : at(data, i) / 255;
        smooth[i] = lerp(at(smooth, i), target, 0.2);
      }

      let bassSum = 0;
      for (let i = 0; i <= 8; i++) bassSum += at(smooth, i);
      const bass = clamp((bassSum / 9) * 1.3, 0, 1);

      // Trail
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(0,0,0,${fadeAlpha})`;
      ctx.fillRect(0, 0, w, h);

      // Waves
      WAVES.forEach((layer, idx) => drawWave(layer, idx, bass));

      // Pointer smoothing
      ptr.sx = lerp(ptr.sx, ptr.x, 0.2);
      ptr.sy = lerp(ptr.sy, ptr.y, 0.2);
      ptr.vis = lerp(ptr.vis, ptr.active && ptr.seen ? 1 : 0, 0.1);

      // Particles
      const radius = 220;
      const push = bass - 0.3; // >0 push, <0 pull
      for (const p of particles) {
        p.vx += (Math.random() - 0.5) * 0.02 * k + Math.sin(t * 0.5 + p.phase) * 0.008 * k;
        p.vy += (Math.random() - 0.5) * 0.02 * k + Math.cos(t * 0.4 + p.phase) * 0.008 * k;

        if (ptr.active && ptr.seen) {
          const dx = ptr.sx - p.x;
          const dy = ptr.sy - p.y;
          const d = Math.hypot(dx, dy);
          if (d > 1 && d < radius) {
            const f = 1 - d / radius;
            const strength = push > 0 ? -push * 1.6 : -push * 0.25;
            p.vx += (dx / d) * f * strength * k;
            p.vy += (dy / d) * f * strength * k;
          }
        }

        const damp = Math.pow(0.96, k);
        p.vx *= damp;
        p.vy *= damp;
        const sp = Math.hypot(p.vx, p.vy);
        const maxSp = 3;
        if (sp > maxSp) {
          p.vx = (p.vx / sp) * maxSp;
          p.vy = (p.vy / sp) * maxSp;
        }

        p.x += p.vx * k * 2;
        p.y += p.vy * k * 2;

        if (p.x < 0) {
          p.x = 0;
          p.vx = Math.abs(p.vx);
        } else if (p.x > w) {
          p.x = w;
          p.vx = -Math.abs(p.vx);
        }
        if (p.y < 0) {
          p.y = 0;
          p.vy = Math.abs(p.vy);
        } else if (p.y > h) {
          p.y = h;
          p.vy = -Math.abs(p.vy);
        }

        const r = p.r * (1 + bass * 2.2);
        const alpha = clamp(0.3 + bass * 0.6, 0, 1);
        ctx.fillStyle = `rgba(${p.rgb[0]},${p.rgb[1]},${p.rgb[2]},${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ring
      if (!reduced && ptr.vis > 0.01) {
        for (let r = 0; r < 2; r++) {
          const ph = (t * 0.8 + r * 0.5) % 1;
          const rad = 20 + ph * (40 + bass * 120);
          const a = (1 - ph) * 0.5 * ptr.vis;
          ctx.strokeStyle = `rgba(255,0,0,${a})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(ptr.sx, ptr.sy, rad, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(149,1,1,${0.6 * ptr.vis})`;
        ctx.beginPath();
        ctx.arc(ptr.sx, ptr.sy, 2 + bass * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('pointerup', onRelease);
      window.removeEventListener('pointercancel', onRelease);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      ptr.active = false;
      ptr.seen = false;
      ptr.vis = 0;
    };
  }, [isPlaygroundOpen]);

  const btnBase =
    'inline-flex items-center justify-center rounded-full border border-[#950101]/60 bg-black/60 text-neutral-300 transition-colors hover:bg-[#3D0000]/70 hover:text-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0000]';

  return (
    <AnimatePresence>
      {isPlaygroundOpen && (
        <motion.div
          key="audio-playground"
          role="dialog"
          aria-modal="true"
          aria-label={t(TEXT.dialog)}
          className="fixed inset-0 z-[60] overflow-hidden bg-black"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 h-full w-full touch-none"
          />

          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => setPlaygroundOpen(false)}
            aria-label={t(TEXT.close)}
            className={`${btnBase} absolute right-4 top-4 h-10 w-10 sm:right-6 sm:top-6`}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <AnimatePresence>
            {showHint && (
              <motion.div
                key="hint"
                className="pointer-events-none absolute left-1/2 top-[18%] w-[90%] -translate-x-1/2 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
              >
                <p className="text-sm tracking-widest text-neutral-400">{t(TEXT.hint)}</p>
                {!isPlaying && (
                  <p className="mt-2 text-xs tracking-widest text-[#950101]">
                    {t(TEXT.hintPaused)}
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="pointer-events-none absolute bottom-24 left-4 max-w-[70%] sm:bottom-6 sm:left-6 sm:max-w-[40%]">
            <p className="truncate text-sm font-medium text-neutral-200">
              {currentTrack.title}
            </p>
            <p className="truncate text-xs text-neutral-500">{currentTrack.artist}</p>
            <p className="mt-1 truncate text-[11px] uppercase tracking-widest text-[#950101]">
              {t(currentTrack.mood)}
            </p>
          </div>

          <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-3">
            <button
              type="button"
              onClick={prevTrack}
              aria-label={t(TEXT.prev)}
              className={`${btnBase} h-10 w-10`}
            >
              <SkipBack className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? t(TEXT.pause) : t(TEXT.play)}
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#FF0000]/40 bg-[#950101] text-neutral-100 transition-colors hover:bg-[#FF0000] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0000] focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              {isPlaying ? (
                <Pause className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Play className="h-5 w-5 translate-x-[1px]" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={nextTrack}
              aria-label={t(TEXT.next)}
              className={`${btnBase} h-10 w-10`}
            >
              <SkipForward className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
