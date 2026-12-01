import { motion } from 'framer-motion'
import { BookOpen, Briefcase, GraduationCap, Quote } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import {
  CORE_SKILLS,
  EDUCATION,
  EXPERIENCE_TIMELINE,
  PROFILE,
  RESEARCH_ITEMS,
} from '../../data/content'

export function JourneySection() {
  const { lang, t } = useLanguage()

  return (
    <section id="journey" className="border-b border-zinc-900 bg-black py-16 sm:py-20">
      <div className="mx-auto max-w-6xl space-y-16 px-4 sm:px-6">
        {/* Part 1: Research & Fieldwork Cards */}
        <div>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#950101]">
                {lang === 'id' ? 'Riset & Pengalaman Lapangan' : 'Research & Fieldwork'}
              </p>
              <h2 className="mt-1 font-display text-4xl font-bold uppercase tracking-tight text-zinc-100 sm:text-5xl">
                {lang === 'id' ? 'Psikologi dalam Aksi' : 'Psychology in Practice'}
              </h2>
            </div>
            <span className="font-mono text-xs text-zinc-500">
              {lang === 'id' ? 'Klinis · Psikometri · Pengabdian' : 'Clinical · Psychometrics · Outreach'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {RESEARCH_ITEMS.map((item, idx) => (
              <motion.article
                key={item.index}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="group flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-noir-900/90 p-6 transition hover:border-[#950101]/80 hover:bg-noir-850"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <span className="font-mono text-lg font-semibold text-[#FF0000]/90">
                      {item.index}
                    </span>
                    <span className="rounded-full border border-zinc-800 bg-black/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      {t(item.status)}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    {t(item.context)}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold leading-snug text-zinc-100 transition group-hover:text-white">
                    {t(item.title)}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                    {t(item.description)}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-2 border-t border-zinc-800/70 pt-3 font-mono text-[11px] text-zinc-500">
                  <BookOpen className="h-3.5 w-3.5 text-[#950101]" />
                  <span>{lang === 'id' ? 'Fokus Akademik & Empati' : 'Academic & Empathy Focus'}</span>
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        {/* Part 2: 3-Column Bento (Education & Skills | Leadership Timeline | Manifesto Quote Card) */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Column 1: Education & Skills */}
          <div className="space-y-8 lg:col-span-4">
            <div className="rounded-2xl border border-zinc-800/90 bg-noir-900/80 p-6">
              <div className="mb-5 flex items-center gap-2.5">
                <GraduationCap className="h-4 w-4 text-[#FF0000]" />
                <h3 className="font-display text-2xl uppercase tracking-wide text-zinc-100">
                  {lang === 'id' ? 'Pendidikan' : 'Education'}
                </h3>
              </div>

              <div className="space-y-5">
                {EDUCATION.map((edu) => (
                  <div key={edu.institution + edu.period} className="border-l border-zinc-800 pl-4">
                    <span className="font-mono text-[11px] text-[#FF0000]/90">{edu.period}</span>
                    <h4 className="mt-0.5 text-sm font-semibold text-zinc-100">{edu.institution}</h4>
                    <p className="mt-0.5 text-xs text-zinc-400">{t(edu.program)}</p>
                    {edu.highlight && (
                      <p className="mt-2 rounded-lg border border-zinc-800/80 bg-black/60 p-2.5 text-[11px] leading-relaxed text-zinc-300">
                        {t(edu.highlight)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800/90 bg-noir-900/80 p-6">
              <h3 className="mb-4 font-display text-2xl uppercase tracking-wide text-zinc-100">
                {lang === 'id' ? 'Kompetensi Utama' : 'Core Skills'}
              </h3>
              <div className="flex flex-wrap gap-2">
                {CORE_SKILLS.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-zinc-800 bg-black/70 px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition hover:border-[#950101] hover:text-white"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Column 2: Leadership Timeline (01-05) */}
          <div className="rounded-2xl border border-zinc-800/90 bg-noir-900/80 p-6 lg:col-span-5">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Briefcase className="h-4 w-4 text-[#FF0000]" />
                <h3 className="font-display text-2xl uppercase tracking-wide text-zinc-100">
                  {lang === 'id' ? 'Jejak Kepemimpinan' : 'Leadership Journey'}
                </h3>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                2017–2026
              </span>
            </div>

            <div className="relative space-y-6 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-gradient-to-b before:from-[#FF0000] before:via-[#950101]/60 before:to-zinc-800">
              {EXPERIENCE_TIMELINE.map((exp, idx) => (
                <motion.div
                  key={exp.index}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className="relative pl-11"
                >
                  <span className="absolute left-0 top-0.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#950101]/80 bg-black font-mono text-[11px] font-semibold text-zinc-100 shadow-[0_0_15px_rgba(149,1,1,0.3)]">
                    {exp.index}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#3D0000]/70 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-100">
                      {exp.period}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-400">{exp.organization}</span>
                  </div>

                  <h4 className="mt-1.5 text-sm font-semibold text-zinc-100">{t(exp.role)}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">{t(exp.summary)}</p>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {exp.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-zinc-800/80 px-2 py-0.5 font-mono text-[10px] text-zinc-500"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Column 3: Crimson Gradient Manifesto Card */}
          <motion.aside
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#950101]/60 bg-crimson-card p-7 lg:col-span-3"
          >
            <div className="pointer-events-none absolute inset-0 noise-overlay opacity-40" />

            <div className="relative space-y-5">
              <Quote className="h-8 w-8 text-[#FF0000]/90" />
              <p className="font-serif text-2xl italic leading-snug text-zinc-100">
                “{t(PROFILE.manifesto.quote)}”
              </p>
              <p className="font-serif text-xl italic text-zinc-300">— {PROFILE.shortName}</p>
            </div>

            <div className="relative mt-8 space-y-4 border-t border-white/15 pt-5">
              <div className="flex flex-wrap gap-1.5">
                {PROFILE.manifesto.values.map((val) => (
                  <span
                    key={val}
                    className="rounded-full border border-white/20 bg-black/30 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-100"
                  >
                    {val}
                  </span>
                ))}
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-200/85">
                {t(PROFILE.manifesto.footerNote)}
              </p>
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  )
}
