import { useEffect, useState } from 'react'
import { AudioProvider } from './context/AudioContext'
import { LanguageProvider, useLanguage } from './context/LanguageContext'
import { FooterSection } from './components/core/FooterSection'
import { HeroHub } from './components/core/HeroHub'
import { TopBar } from './components/core/TopBar'
import { DualShowcase } from './components/showcase/DualShowcase'
import { JourneySection } from './components/showcase/JourneySection'

function HubWorkspace() {
  const { lang } = useLanguage()
  const [commandOpen, setCommandOpen] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <TopBar onOpenCommandPalette={() => setCommandOpen(true)} />

      <main>
        <HeroHub />
        <JourneySection />
        <DualShowcase />

        {/* SLOT CLAUDE INTERAKTIF:
            1. <MusicPlayerDrawer />
            2. <AudioPlayground />
            3. <AskMyCvDrawer />
            4. Ganti modal placeholder di bawah dengan <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
        */}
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
                  ? 'Slot ini siap diganti dengan CommandPalette.tsx, MusicPlayerDrawer.tsx, AudioPlayground.tsx, dan AskMyCvDrawer.tsx.'
                  : 'Ready to be upgraded with CommandPalette.tsx, MusicPlayerDrawer.tsx, AudioPlayground.tsx, and AskMyCvDrawer.tsx.'}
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
