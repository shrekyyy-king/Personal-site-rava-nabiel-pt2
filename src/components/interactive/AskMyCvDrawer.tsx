import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MessageCircle, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { ASSISTANT_KNOWLEDGE as CV_KNOWLEDGE, PROFILE } from '../../data/content';

type Lang = 'id' | 'en';
type LocalizedText = { id: string; en: string };

interface KnowledgeEntry {
  id: string;
  /** Kata kunci campuran ID + EN supaya pertanyaan lintas bahasa tetap terjawab. */
  keywords: string[];
  answer: LocalizedText;
}

interface ChatMessage {
  id: number;
  role: 'user' | 'bot';
  text: string;
}

const PUBLIC_EMAIL = PROFILE.emailPublic;
const MIN_SCORE = 2;

const ASSISTANT_KNOWLEDGE: KnowledgeEntry[] = [
  ...CV_KNOWLEDGE.map((item) => ({
    id: item.id,
    keywords: item.keywords,
    answer: item.answer,
  })),
  {
    id: 'journey',
    keywords: ['journey', 'perjalanan', 'timeline', 'riwayat', 'story', 'cerita', 'pengalaman', 'experience', 'karier', 'career'],
    answer: {
      id: 'Bagian Perjalanan (Journey) ada di halaman ini — memuat riset SERVQUAL, pendidikan Psikologi UMS, dan timeline DPM 2024–2026. Tekan Ctrl+K lalu pilih "Perjalanan".',
      en: 'The Journey section is on this page — covering SERVQUAL research, UMS Psychology education, and the 2024–2026 DPM timeline. Press Ctrl+K and choose "Journey".',
    },
  },
  {
    id: 'music',
    keywords: ['musik', 'music', 'lagu', 'song', 'track', 'player', 'putar', 'play', 'audio', 'playground', 'suara', 'sound'],
    answer: {
      id: 'Situs ini punya music player vinyl dan Audio Playground reaktif. Kamu bisa memutar, menjeda, ganti lagu, dan membuka keduanya lewat tombol di kiri bawah atau Ctrl+K.',
      en: 'This site has a vinyl music player and an audio-reactive Playground. You can play, pause, switch tracks, and open both from the bottom-left player or Ctrl+K.',
    },
  },
  {
    id: 'shortcuts',
    keywords: ['shortcut', 'pintasan', 'keyboard', 'palette', 'palet', 'perintah', 'command', 'ctrl', 'cmd', 'bahasa', 'language', 'translate', 'terjemah', 'inggris', 'english', 'indonesia'],
    answer: {
      id: 'Tekan Ctrl+K (Cmd+K di Mac) untuk membuka palet perintah: navigasi cepat, ganti bahasa ID/EN, kontrol musik, dan Ask My CV.',
      en: 'Press Ctrl+K (Cmd+K on Mac) to open the command palette: quick navigation, ID/EN language switch, music controls, and Ask My CV.',
    },
  },
];

const STOPWORDS = new Set([
  'apa', 'yang', 'dan', 'di', 'ke', 'dari', 'ini', 'itu', 'untuk', 'dengan', 'adalah', 'bisa', 'ada', 'saya', 'kamu', 'anda', 'dia', 'nya', 'atau', 'kah',
  'the', 'a', 'an', 'is', 'are', 'of', 'to', 'and', 'in', 'on', 'for', 'with', 'what', 'who', 'does', 'do', 'can', 'i', 'you', 'me', 'my', 'his', 'her', 'how', 'about', 'tell',
]);

const TEXT = {
  button: { id: 'Ask My CV', en: 'Ask My CV' },
  title: { id: 'Ask My CV', en: 'Ask My CV' },
  subtitle: { id: 'Tanya seputar profil Rava', en: "Ask about Rava's profile" },
  close: { id: 'Tutup obrolan', en: 'Close chat' },
  reset: { id: 'Reset percakapan', en: 'Reset conversation' },
  send: { id: 'Kirim pertanyaan', en: 'Send question' },
  placeholder: { id: 'Tulis pertanyaanmu…', en: 'Type your question…' },
  suggested: { id: 'Pertanyaan cepat', en: 'Quick questions' },
  typing: { id: 'Sedang mengetik', en: 'Typing' },
  welcome: {
    id: 'Halo! Saya asisten CV Rava. Tanyakan sesuatu, atau pilih salah satu pertanyaan cepat di bawah.',
    en: "Hi! I'm Rava's CV assistant. Ask me something, or pick one of the quick questions below.",
  },
  fallback: {
    id: `Maaf, saya belum punya informasi untuk itu. Coba salah satu pertanyaan cepat di bawah, atau kirim email ke ${PUBLIC_EMAIL}.`,
    en: `Sorry, I don't have information on that yet. Try one of the quick questions below, or email ${PUBLIC_EMAIL}.`,
  },
} satisfies Record<string, LocalizedText>;

const SUGGESTED_PROMPTS: LocalizedText[] = [
  ...CV_KNOWLEDGE.slice(0, 4).map((item) => item.questionSample),
  { id: 'Bagaimana cara menghubungi Rava?', en: 'How can I contact Rava?' },
  { id: 'Ada fitur musik & pintasan apa?', en: 'What music & shortcut features exist?' },
];

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(s: string): string[] {
  return normalize(s)
    .split(' ')
    .filter((tok) => tok.length > 0 && !STOPWORDS.has(tok));
}

function scoreEntry(queryTokens: string[], entry: KnowledgeEntry): number {
  const kw = new Set(entry.keywords.flatMap((k) => normalize(k).split(' ')).filter(Boolean));
  let score = 0;
  for (const tok of queryTokens) {
    if (kw.has(tok)) {
      score += 2;
      continue;
    }
    if (tok.length < 4) continue;
    for (const k of kw) {
      if (k.length >= 4 && (k.startsWith(tok) || tok.startsWith(k))) {
        score += 1;
        break;
      }
    }
  }
  return score;
}

export function answerQuestion(question: string, lang: Lang): string {
  const tokens = tokenize(question);
  let best: KnowledgeEntry | null = null;
  let bestScore = 0;
  for (const entry of ASSISTANT_KNOWLEDGE) {
    const s = scoreEntry(tokens, entry);
    if (s > bestScore) {
      best = entry;
      bestScore = s;
    }
  }
  if (best && bestScore >= MIN_SCORE) return best.answer[lang];
  return TEXT.fallback[lang];
}

export default function AskMyCvDrawer() {
  const { lang, t } = useLanguage();
  const reduceMotion = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  const nextId = useRef(1);
  const answerTimer = useRef<number | undefined>(undefined);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Open via global event (from CommandPalette).
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener('rava:open-ask-cv', onOpen);
    return () => window.removeEventListener('rava:open-ask-cv', onOpen);
  }, []);

  // Esc closes.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Responsive layout flag (bottom sheet vs side panel).
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => () => window.clearTimeout(answerTimer.current), []);

  // Focus input on open.
  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 150);
    return () => window.clearTimeout(id);
  }, [open]);

  // Auto-scroll to latest.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [messages, typing, open, reduceMotion]);

  const sendQuestion = useCallback(
    (raw: string) => {
      const q = raw.trim();
      if (!q || typing) return;
      const userMsg: ChatMessage = { id: nextId.current++, role: 'user', text: q };
      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      setTyping(true);
      const delay = 500 + Math.random() * 300;
      window.clearTimeout(answerTimer.current);
      answerTimer.current = window.setTimeout(() => {
        const reply: ChatMessage = {
          id: nextId.current++,
          role: 'bot',
          text: answerQuestion(q, lang),
        };
        setMessages((prev) => [...prev, reply]);
        setTyping(false);
      }, delay);
    },
    [lang, typing],
  );

  const resetChat = useCallback(() => {
    window.clearTimeout(answerTimer.current);
    setMessages([]);
    setTyping(false);
    setInput('');
  }, []);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    sendQuestion(input);
  };

  const dur = reduceMotion ? 0 : 0.28;
  const panelHidden = isDesktop ? { x: '100%', y: 0 } : { x: 0, y: '100%' };
  const panelShown = { x: 0, y: 0 };

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            key="fab"
            type="button"
            onClick={() => setOpen(true)}
            aria-label={t({ id: 'Buka Ask My CV', en: 'Open Ask My CV' })}
            className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full border border-[#950101] bg-black px-4 py-3 text-sm font-medium text-white shadow-[0_0_24px_rgba(149,1,1,0.5)] transition-colors hover:bg-[#3D0000] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0000]"
            initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.9 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
          >
            <MessageCircle className="h-4 w-4 text-[#FF0000]" aria-hidden="true" />
            {t(TEXT.button)}
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <div key="drawer" className="fixed inset-0 z-50">
            <motion.button
              type="button"
              aria-label={t(TEXT.close)}
              tabIndex={-1}
              onClick={() => setOpen(false)}
              className="absolute inset-0 h-full w-full cursor-default bg-black/70 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: dur }}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={t(TEXT.title)}
              className="absolute bottom-0 left-0 right-0 flex max-h-[85vh] flex-col overflow-hidden rounded-t-2xl border border-[#3D0000] bg-black shadow-[0_0_60px_rgba(149,1,1,0.35)] sm:left-auto sm:top-0 sm:h-full sm:max-h-none sm:w-full sm:max-w-md sm:rounded-none sm:rounded-l-2xl"
              initial={panelHidden}
              animate={panelShown}
              exit={panelHidden}
              transition={{ duration: dur, ease: 'easeOut' }}
            >
              <header className="flex items-center gap-3 border-b border-[#3D0000] px-4 py-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3D0000]">
                  <Sparkles className="h-4 w-4 text-[#FF0000]" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-sm font-semibold text-white">{t(TEXT.title)}</h2>
                  <p className="truncate text-xs text-neutral-500">{t(TEXT.subtitle)}</p>
                </div>
                <button
                  type="button"
                  onClick={resetChat}
                  aria-label={t(TEXT.reset)}
                  title={t(TEXT.reset)}
                  className="rounded-full p-2 text-neutral-400 transition-colors hover:bg-[#3D0000] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0000]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={t(TEXT.close)}
                  className="rounded-full p-2 text-neutral-400 transition-colors hover:bg-[#3D0000] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0000]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </header>

              <div
                ref={scrollRef}
                className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
                aria-live="polite"
              >
                <div className="flex justify-start">
                  <p className="max-w-[85%] rounded-2xl rounded-bl-sm border border-[#3D0000] bg-neutral-900 px-3.5 py-2.5 text-sm leading-relaxed text-neutral-200">
                    {t(TEXT.welcome)}
                  </p>
                </div>

                {messages.map((m) => (
                  <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <p
                      className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        m.role === 'user'
                          ? 'rounded-br-sm bg-[#950101] text-white'
                          : 'rounded-bl-sm border border-[#3D0000] bg-neutral-900 text-neutral-200'
                      }`}
                    >
                      {m.text}
                    </p>
                  </div>
                ))}

                {typing && (
                  <div className="flex justify-start">
                    <div
                      role="status"
                      aria-label={t(TEXT.typing)}
                      className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-[#3D0000] bg-neutral-900 px-4 py-3"
                    >
                      {[0, 1, 2].map((i) => (
                        <motion.span
                          key={i}
                          className="h-1.5 w-1.5 rounded-full bg-[#FF0000]"
                          animate={reduceMotion ? { opacity: 0.8 } : { opacity: [0.3, 1, 0.3] }}
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { duration: 0.9, repeat: Infinity, delay: i * 0.15 }
                          }
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-[#3D0000] px-4 pt-3">
                <p className="mb-2 text-xs text-neutral-500">{t(TEXT.suggested)}</p>
                <div className="flex max-h-24 flex-wrap gap-2 overflow-y-auto">
                  {SUGGESTED_PROMPTS.map((p) => (
                    <button
                      key={p.en}
                      type="button"
                      onClick={() => sendQuestion(t(p))}
                      disabled={typing}
                      className="rounded-full border border-[#3D0000] px-3 py-1.5 text-xs text-neutral-300 transition-colors hover:border-[#950101] hover:bg-[#3D0000] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0000] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {t(p)}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={onSubmit} className="flex items-center gap-2 px-4 pb-4 pt-3">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  type="text"
                  autoComplete="off"
                  aria-label={t(TEXT.placeholder)}
                  placeholder={t(TEXT.placeholder)}
                  className="min-w-0 flex-1 rounded-full border border-[#3D0000] bg-neutral-950 px-4 py-2.5 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-[#950101] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0000]"
                />
                <button
                  type="submit"
                  aria-label={t(TEXT.send)}
                  disabled={!input.trim() || typing}
                  className="rounded-full bg-[#950101] p-2.5 text-white transition-colors hover:bg-[#FF0000] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0000] disabled:cursor-not-allowed disabled:bg-neutral-800 disabled:text-neutral-500"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
