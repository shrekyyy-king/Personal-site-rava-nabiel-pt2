import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, FileSpreadsheet, Globe, Video, X } from 'lucide-react'
import { useState } from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { CAREER_PORTFOLIO, CREATIVE_LAB_ITEMS } from '../../data/content'
import type { CreativeLabCategory, CreativeLabItem } from '../../types/portfolio'

type ShowcaseTab = 'career' | 'lab'
type LabFilter = 'all' | CreativeLabCategory

export function DualShowcase() {
  const { lang, t } = useLanguage()
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('career')
  const [labFilter, setLabFilter] = useState<LabFilter>('all')
  const [selectedLabItem, setSelectedLabItem] = useState<CreativeLabItem | null>(null)

  const filteredLabItems =
    labFilter === 'all'
      ? CREATIVE_LAB_ITEMS
      : CREATIVE_LAB_ITEMS.filter((item) => item.category === labFilter)

  const getCategoryIcon = (category: CreativeLabCategory) => {
    switch (category) {
      case 'excel':
        return <FileSpreadsheet className="h-4 w-4 text-[#FF0000]" />
      case 'financial-web':
        return <Globe className="h-4 w-4 text-[#FF0000]" />
      case 'tiktok':
        return <Video className="h-4 w-4 text-[#FF0000]" />
    }
  }

  return (
    <section id="showcase" className="border-b border-zinc-900 bg-noir-950 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header + Tab Switcher */}
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#950101]">
              {lang === 'id' ? 'Portofolio & Ruang Karya' : 'Portfolio & Creative Space'}
            </p>
            <h2 className="mt-1 font-display text-4xl font-bold uppercase tracking-tight text-zinc-100 sm:text-5xl">
              {activeTab === 'career'
                ? lang === 'id'
                  ? 'Portofolio Kerja & Psikologi'
                  : 'Career & Psychology Works'
                : lang === 'id'
                  ? 'Creative Lab: Di Luar Psikologi'
                  : 'Creative Lab: Beyond Psychology'}
            </h2>
          </div>

          <div className="inline-flex rounded-full border border-zinc-800 bg-black p-1">
            <button
              type="button"
              onClick={() => setActiveTab('career')}
              className={`rounded-full px-4 py-2 font-mono text-xs uppercase tracking-wider transition ${
                activeTab === 'career'
                  ? 'bg-[#950101] text-white'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              {lang === 'id' ? '01 · Kerja & Riset' : '01 · Career'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('lab')}
              className={`rounded-full px-4 py-2 font-mono text-xs uppercase tracking-wider transition ${
                activeTab === 'lab'
                  ? 'bg-[#950101] text-white'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              {lang === 'id' ? '02 · Creative Lab' : '02 · Creative Lab'}
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'career' ? (
            <motion.div
              key="career"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 gap-6 md:grid-cols-3"
            >
              {CAREER_PORTFOLIO.map((project) => (
                <article
                  key={project.id}
                  className="group flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-black/80 p-6 transition hover:border-[#950101]"
                >
                  <div>
                    <div className="mb-5 flex items-center justify-between border-b border-zinc-900 pb-3">
                      <span className="font-mono text-xl font-semibold text-[#FF0000]/90">
                        {project.index}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                        {t(project.category)}
                      </span>
                    </div>

                    <h3 className="text-xl font-semibold leading-snug text-zinc-100">
                      {t(project.title)}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                      {t(project.summary)}
                    </p>
                    <div className="mt-4 rounded-xl border border-zinc-900 bg-noir-900/70 p-3">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#950101]">
                        {lang === 'id' ? 'Dampak' : 'Impact'}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                        {t(project.impact)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-zinc-800 px-2 py-0.5 font-mono text-[10px] text-zinc-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="lab"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              {/* Category Filter */}
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'all', label: lang === 'id' ? 'Semua Karya' : 'All Works' },
                    { id: 'excel', label: 'Excel Tools' },
                    { id: 'financial-web', label: 'Financial Web' },
                    { id: 'tiktok', label: 'TikTok Video' },
                  ] as const
                ).map((filter) => (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setLabFilter(filter.id)}
                    className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition ${
                      labFilter === filter.id
                        ? 'border-[#950101] bg-[#3D0000]/60 text-white'
                        : 'border-zinc-800 bg-black text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {filteredLabItems.map((item) => (
                  <article
                    key={item.id}
                    className="group flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-black/80 p-6 transition hover:border-[#950101]"
                  >
                    <div>
                      <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getCategoryIcon(item.category)}
                          <span className="font-mono text-xs uppercase tracking-widest text-zinc-400">
                            {item.category}
                          </span>
                        </div>
                        {item.isPlaceholder && (
                          <span className="rounded bg-zinc-900 px-2 py-0.5 font-mono text-[10px] text-zinc-500">
                            template slot
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-semibold text-zinc-100">{t(item.title)}</h3>
                      <p className="mt-1 font-mono text-[11px] text-[#950101]">
                        {t(item.subtitle)}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                        {t(item.description)}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-zinc-900 pt-4">
                      <button
                        type="button"
                        onClick={() => setSelectedLabItem(item)}
                        className="font-mono text-xs uppercase tracking-wider text-zinc-200 transition hover:text-[#FF0000]"
                      >
                        {lang === 'id' ? 'Lihat Detail →' : 'Inspect →'}
                      </button>

                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs text-zinc-400 transition hover:text-white"
                      >
                        <span>{t(item.actionLabel)}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Detail Modal for Creative Lab */}
      <AnimatePresence>
        {selectedLabItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setSelectedLabItem(null)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-[#950101]/70 bg-noir-900 p-6 shadow-[0_0_50px_rgba(149,1,1,0.28)]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#FF0000]">
                    Creative Lab · {selectedLabItem.category}
                  </span>
                  <h3 className="mt-1 text-xl font-semibold text-zinc-100">
                    {t(selectedLabItem.title)}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedLabItem(null)}
                  className="rounded-lg border border-zinc-800 p-1.5 text-zinc-400 hover:border-zinc-700 hover:text-white"
                  aria-label="Close modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                {t(selectedLabItem.description)}
              </p>

              <ul className="mt-4 space-y-2 rounded-xl border border-zinc-800 bg-black/60 p-4">
                {selectedLabItem.highlights.map((hl, index) => (
                  <li key={index} className="flex items-center gap-2 text-xs text-zinc-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF0000]" />
                    <span>{t(hl)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] text-zinc-500">
                  {lang === 'id'
                    ? 'Edit tautan di src/data/content.ts → CREATIVE_LAB_ITEMS'
                    : 'Update URL in src/data/content.ts → CREATIVE_LAB_ITEMS'}
                </span>
                <a
                  href={selectedLabItem.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#950101] px-4 py-2 font-mono text-xs uppercase tracking-wider text-white transition hover:bg-[#FF0000]"
                >
                  <span>{t(selectedLabItem.actionLabel)}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
