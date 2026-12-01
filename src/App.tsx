import { useState } from 'react'
import { AudioProvider } from './context/AudioContext'
import { LanguageProvider, useLanguage } from './context/LanguageContext'
import { FooterSection } from './components/core/FooterSection'
import { HeroHub } from './components/core/HeroHub'
import { TopBar } from './components/core/TopBar'

function HubWorkspace() {
  const { lang } = useLanguage()
  const [commandOpen, setCommandOpen] = useState(false)

  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <TopBar onOpenCommandPalette={() => setCommandOpen(true)} />

      <main>
        <HeroHub />

        {/* SLOT CLAUDE 2: Ganti blok ini dengan <JourneySection /> & <DualShowcase /> */}
        <section
          id="journey"
          className="mx-auto max-w-6xl border-b border-zinc-900 px-4 py-16 sm:px-6"
        >
          <div className="rounded-2xl border border-dashed border-zinc-800 bg-noir-900/60 p-8 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#950101]">
              Module Slot · Claude 2
            </p>
            <h2 className="mt-2 font-display text-3xl uppercase text-zinc-200">
              {lang === 'id'
                ? 'CV Psikologi, Timeline DPM & Dual Showcase (Kerja + Creative Lab)'
                : 'Psychology CV, DPM Timeline & Dual Showcase (Career + Creative Lab)'}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-zinc-400">
              {lang === 'id'
                ? 'Data lengkap sudah siap di src/data/content.ts — siap dirakit menjadi section interaktif oleh Akun Claude berikutnya.'
                : 'Structured bilingual data is ready in src/data/content.ts for the next Claude builder.'}
            </p>
          </div>
        </section>

        {/* SLOT CLAUDE 3: <MusicDrawer />, <AudioPlayground />, <CommandPalette />, <AskMyCvDrawer /> */}
        {commandOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setCommandOpen(false)}
          >
            <div
              className="w-full max-w-md rounded-2xl border border-[#950101]/60 bg-noir-900 p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="font-mono text-xs uppercase tracking-widest text-[#FF0000]">
                Command Palette · Preview Shell
              </p>
              <p className="mt-2 text-sm text-zinc-300">
                {lang === 'id'
                  ? 'Slot ini siap diisi oleh Claude 3 menjadi Command Palette Ctrl+K penuh, Audio-Reactive Playground, dan Ask My CV Concierge.'
                  : 'Ready for Claude 3 to upgrade into full Ctrl+K Command Palette, Audio-Reactive Playground, and Ask My CV.'}
              </p>
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                className="mt-4 rounded-lg border border-zinc-700 px-3 py-1.5 font-mono text-xs text-zinc-200 hover:border-[#950101]"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </main>

      <FooterSection />
    </div>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <AudioProvider>
        <HubWorkspace />
      </AudioProvider>
    </LanguageProvider>
  )
}
