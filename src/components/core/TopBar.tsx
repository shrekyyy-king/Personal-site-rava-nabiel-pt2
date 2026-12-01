import { Disc3, Globe, Search } from 'lucide-react'
import { useAudio } from '../../context/AudioContext'
import { useLanguage } from '../../context/LanguageContext'
import { PROFILE } from '../../data/content'

interface TopBarProps {
  onOpenCommandPalette?: () => void
}

export function TopBar({ onOpenCommandPalette }: TopBarProps) {
  const { lang, toggleLang, t } = useLanguage()
  const { isPlaying, currentTrack, togglePlay, setPlayerExpanded } = useAudio()

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-900/90 bg-black/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Monogram & Status */}
        <a href="#top" className="group flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded border border-zinc-800 bg-noir-900 font-mono text-xs font-semibold tracking-widest text-zinc-100 transition group-hover:border-[#950101]">
            {PROFILE.monogram}
          </span>
          <div className="hidden sm:block">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-400">
              {t(PROFILE.statusBadge)}
            </p>
          </div>
        </a>

        {/* Right: Utility Controls */}
        <div className="flex items-center gap-2">
          {/* Mini Now Playing Pill */}
          <button
            type="button"
            onClick={() => {
              if (!isPlaying) togglePlay()
              setPlayerExpanded(true)
            }}
            className="flex items-center gap-2 rounded-full border border-zinc-800 bg-noir-900/90 px-3 py-1.5 text-xs text-zinc-300 transition hover:border-[#950101] hover:text-white"
            title={isPlaying ? 'Open Music Deck' : 'Play Curated Music'}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isPlaying ? 'animate-pulse bg-[#FF0000]' : 'bg-zinc-600'
              }`}
            />
            <Disc3 className={`h-3.5 w-3.5 ${isPlaying ? 'animate-spin text-[#FF0000]' : 'text-zinc-400'}`} />
            <span className="hidden max-w-[135px] truncate font-mono text-[11px] md:inline">
              {currentTrack.title}
            </span>
          </button>

          {/* Command Palette Trigger */}
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="flex items-center gap-2 rounded-full border border-zinc-800 bg-noir-900/90 px-3 py-1.5 font-mono text-[11px] text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100"
          >
            <Search className="h-3 w-3" />
            <span className="hidden sm:inline">{lang === 'id' ? 'Menu' : 'Jump'}</span>
            <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-300">
              Ctrl K
            </kbd>
          </button>

          {/* Bilingual ID / EN Toggle */}
          <button
            type="button"
            onClick={toggleLang}
            className="flex items-center gap-1.5 rounded-full border border-zinc-800 bg-noir-900/90 px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-200 transition hover:border-[#950101]"
            aria-label="Toggle language"
          >
            <Globe className="h-3 w-3 text-[#950101]" />
            <span>{lang === 'id' ? 'ID' : 'EN'}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
