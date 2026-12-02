import { AudioProvider } from './context/AudioContext'
import { LanguageProvider } from './context/LanguageContext'
import { FooterSection } from './components/core/FooterSection'
import { HeroHub } from './components/core/HeroHub'
import { TopBar } from './components/core/TopBar'
import AskMyCvDrawer from './components/interactive/AskMyCvDrawer'
import AudioPlayground from './components/interactive/AudioPlayground'
import CommandPalette from './components/interactive/CommandPalette'
import MusicPlayerDrawer from './components/interactive/MusicPlayerDrawer'
import { DualShowcase } from './components/showcase/DualShowcase'
import { JourneySection } from './components/showcase/JourneySection'

export default function App() {
  return (
    <LanguageProvider>
      <AudioProvider>
        <div className="min-h-screen bg-black text-zinc-100">
          <TopBar />

          <main>
            <HeroHub />
            <JourneySection />
            <DualShowcase />
          </main>

          <FooterSection />

          <MusicPlayerDrawer />
          <AudioPlayground />
          <CommandPalette />
          <AskMyCvDrawer />
        </div>
      </AudioProvider>
    </LanguageProvider>
  )
}
