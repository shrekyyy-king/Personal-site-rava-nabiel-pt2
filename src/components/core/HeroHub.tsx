import { motion } from 'framer-motion'
import { ArrowUpRight, MapPin, Play, Sparkles } from 'lucide-react'
import { useAudio } from '../../context/AudioContext'
import { useLanguage } from '../../context/LanguageContext'
import { PROFILE, SOCIAL_LINKS, STATS } from '../../data/content'

export function HeroHub() {
  const { lang, t } = useLanguage()
  const { isPlaying, togglePlay, setPlaygroundOpen } = useAudio()

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-zinc-900 bg-black pb-14 pt-8 sm:pt-12"
    >
      {/* Ambient Crimson Radial Glow */}
      <div className="pointer-events-none absolute inset-0 bg-crimson-glow" />
      <div className="pointer-events-none absolute inset-0 noise-overlay opacity-50" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* Top Editorial Micro-Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-500">
          <span className="text-[#950101]">● {PROFILE.locationPublic}</span>
          <span>DPM F PSIKOLOGI UMS · 2024–2026</span>
        </div>

        {/* Giant Condensed Backdrop Wordmark */}
        <div className="relative flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            aria-hidden="true"
            className="pointer-events-none select-none text-center font-display text-[17vw] font-bold uppercase leading-[0.82] tracking-tight text-transparent sm:text-[138px] md:text-[168px]"
            style={{
              backgroundImage: 'linear-gradient(180deg, #950101 0%, #3D0000 78%, rgba(0,0,0,0) 100%)',
              WebkitBackgroundClip: 'text',
            }}
          >
            {PROFILE.backdropWord}
          </motion.div>

          {/* 3-Column Editorial Poster Overlay */}
          <div className="relative z-10 -mt-10 grid w-full grid-cols-1 items-end gap-8 sm:-mt-16 lg:grid-cols-12">
            {/* Left: Identity & Bio */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="order-2 space-y-4 lg:order-1 lg:col-span-4 lg:pb-4"
            >
              <div>
                <p className="font-serif text-2xl italic text-zinc-300">
                  {t(PROFILE.greeting)}
                </p>
                <h1 className="font-display text-5xl font-bold uppercase leading-[0.94] tracking-tight text-zinc-100 sm:text-6xl">
                  {PROFILE.shortName}
                </h1>
                <p className="mt-2 font-mono text-xs uppercase tracking-[0.16em] text-[#FF0000]/90">
                  {t(PROFILE.roleTitle)}
                </p>
              </div>

              <p className="max-w-md text-sm leading-relaxed text-zinc-400">
                {t(PROFILE.bio)}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="inline-flex items-center gap-2 rounded-full border border-[#950101] bg-[#3D0000]/60 px-4 py-2 font-mono text-xs uppercase tracking-wider text-white transition hover:bg-[#950101]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>
                    {isPlaying
                      ? lang === 'id'
                        ? 'Musik Aktif'
                        : 'Music Live'
                      : lang === 'id'
                        ? 'Putar Musik'
                        : 'Tune In'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPlaygroundOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-noir-900 px-4 py-2 font-mono text-xs uppercase tracking-wider text-zinc-300 transition hover:border-zinc-600 hover:text-white"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#FF0000]" />
                  <span>Playground</span>
                </button>
              </div>
            </motion.div>

            {/* Center: Monochrome Portrait Frame */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="order-1 flex justify-center lg:order-2 lg:col-span-4"
            >
              <div className="relative h-[320px] w-[260px] overflow-hidden rounded-2xl border border-zinc-800/80 bg-gradient-to-b from-[#3D0000]/35 via-noir-900 to-black shadow-[0_0_60px_rgba(149,1,1,0.22)] sm:h-[380px] sm:w-[300px]">
                {PROFILE.portraitUrl ? (
                  <img
                    src={PROFILE.portraitUrl}
                    alt={PROFILE.name}
                    className="portrait-monochrome h-full w-full object-cover object-top transition duration-500"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-between p-6 text-center">
                    <span className="rounded-full border border-[#950101]/50 bg-black/60 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-300">
                      Monochrome Portrait Slot
                    </span>
                    <div className="flex h-28 w-28 items-center justify-center rounded-full border border-zinc-700 bg-zinc-950/90 font-display text-4xl tracking-wider text-zinc-200 shadow-[0_0_30px_rgba(149,1,1,0.35)]">
                      {PROFILE.monogram}
                    </div>
                    <p className="font-mono text-[10px] leading-relaxed text-zinc-500">
                      {lang === 'id'
                        ? 'Tambahkan fotomu di public/images/portrait.jpg lalu isi portraitUrl di src/data/content.ts'
                        : 'Drop your portrait at public/images/portrait.jpg and update portraitUrl in src/data/content.ts'}
                    </p>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black via-black/60 to-transparent" />
              </div>
            </motion.div>

            {/* Right: Key Stats */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="order-3 grid grid-cols-3 gap-4 border-t border-zinc-900 pt-5 lg:col-span-4 lg:grid-cols-1 lg:border-l lg:border-t-0 lg:pb-4 lg:pl-8 lg:pt-0"
            >
              {STATS.map((stat) => (
                <div key={stat.value} className="space-y-0.5">
                  <div className="font-display text-3xl font-bold tracking-tight text-[#FF0000]/90 sm:text-4xl">
                    {stat.value}
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                    {t(stat.label)}
                  </div>
                </div>
              ))}
              <div className="hidden items-center gap-2 pt-2 font-mono text-[11px] text-zinc-500 lg:flex">
                <MapPin className="h-3.5 w-3.5 text-[#950101]" />
                <span>{PROFILE.locationPublic}</span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Anti-Linktree Bespoke Quick Link Dock */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 rounded-2xl border border-zinc-800/90 bg-noir-900/80 p-3 backdrop-blur"
        >
          <div className="mb-2 flex items-center justify-between px-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
              {lang === 'id' ? 'Tautan Cepat & Kanal Publik' : 'Quick Links & Public Channels'}
            </span>
            <span className="font-mono text-[10px] text-[#950101]">
              {lang === 'id' ? 'Klik untuk terhubung' : 'Connect directly'}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target={item.url.startsWith('http') ? '_blank' : undefined}
                rel={item.url.startsWith('http') ? 'noreferrer' : undefined}
                className="group flex items-center justify-between rounded-xl border border-zinc-800/80 bg-black/70 px-3.5 py-2.5 transition hover:border-[#950101] hover:bg-[#3D0000]/25"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-zinc-100">{item.label}</span>
                    {item.isPlaceholder && (
                      <span className="rounded bg-zinc-800 px-1 py-0.5 font-mono text-[9px] text-zinc-400">
                        soon
                      </span>
                    )}
                  </div>
                  <p className="truncate font-mono text-[11px] text-zinc-500 group-hover:text-zinc-300">
                    {item.handle}
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-600 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#FF0000]" />
              </a>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
