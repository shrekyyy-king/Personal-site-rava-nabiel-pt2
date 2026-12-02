import { Github, Instagram, Mail, MapPin } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { PROFILE } from '../../data/content'

export function FooterSection() {
  const { lang } = useLanguage()

  return (
    <footer className="border-t border-zinc-900 bg-black pb-24 pt-12">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 sm:px-6 md:grid-cols-12">
        <div className="space-y-3 md:col-span-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#950101]">
            {lang === 'id' ? 'Mari Berkolaborasi' : "Let's Work Together"}
          </p>
          <h2 className="font-display text-4xl font-bold uppercase tracking-tight text-zinc-100 sm:text-5xl">
            {PROFILE.name}
          </h2>
          <p className="max-w-md text-sm text-zinc-400">
            {lang === 'id'
              ? 'Terbuka untuk riset psikologi, diskusi kepemimpinan organisasi, kolaborasi konten, dan pengembangan alat produktivitas digital.'
              : 'Open for psychology research collaborations, student leadership dialogues, digital storytelling, and practical web tools.'}
          </p>
        </div>

        <div className="space-y-3 font-mono text-xs text-zinc-300 md:col-span-6 md:justify-self-end">
          <a
            href={`mailto:${PROFILE.emailPublic}`}
            className="flex items-center gap-3 rounded-lg border border-zinc-900 bg-noir-900 px-4 py-2.5 transition hover:border-[#950101]"
          >
            <Mail className="h-4 w-4 text-[#950101]" />
            <span>{PROFILE.emailPublic}</span>
          </a>
          <a
            href="https://instagram.com/mrofanabuel_?bqrl=MWR4dnFuYzVxY3VjaQ=="
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-lg border border-zinc-900 bg-noir-900 px-4 py-2.5 transition hover:border-[#950101]"
          >
            <Instagram className="h-4 w-4 text-[#950101]" />
            <span>@mrofanabuel_</span>
          </a>
          <a
            href="https://github.com/shrekyyy-king"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-lg border border-zinc-900 bg-noir-900 px-4 py-2.5 transition hover:border-[#950101]"
          >
            <Github className="h-4 w-4 text-[#950101]" />
            <span>github.com/shrekyyy-king</span>
          </a>
          <div className="flex items-center gap-3 px-4 py-1 text-zinc-500">
            <MapPin className="h-4 w-4 text-[#950101]" />
            <span>{PROFILE.locationPublic}</span>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-6xl flex-wrap items-center justify-between gap-2 border-t border-zinc-900/80 px-4 pt-6 font-mono text-[11px] text-zinc-600 sm:px-6">
        <span>© {new Date().getFullYear()} {PROFILE.name}</span>
        <div className="flex items-center gap-4">
          <a href="./admin.html" className="text-zinc-500 transition hover:text-[#FF0000]">
            Content Studio
          </a>
          <span>Crimson Noir Edition · Psychology × Digital</span>
        </div>
      </div>
    </footer>
  )
}
