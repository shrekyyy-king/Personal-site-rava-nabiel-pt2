import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Compass,
  CornerDownLeft,
  Languages,
  LayoutGrid,
  Mail,
  Music,
  Pause,
  Play,
  Search,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  ChevronUp,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';
import { useLanguage } from '../../context/LanguageContext';
import { PROFILE } from '../../data/content';

type LocalizedText = { id: string; en: string };
type GroupKey = 'nav' | 'lang' | 'music' | 'other';

interface Command {
  id: string;
  group: GroupKey;
  label: LocalizedText;
  icon: LucideIcon;
  hint: string;
  keepOpen?: boolean;
  run: () => void;
}

const PUBLIC_EMAIL = PROFILE.emailPublic;
const GROUP_ORDER: GroupKey[] = ['nav', 'lang', 'music', 'other'];

const TEXT = {
  dialogLabel: { id: 'Palet perintah', en: 'Command palette' },
  placeholder: { id: 'Ketik perintah atau cari…', en: 'Type a command or search…' },
  empty: { id: 'Tidak ada perintah yang cocok.', en: 'No matching commands.' },
  emptyHint: { id: 'Coba kata kunci lain.', en: 'Try another keyword.' },
  copied: { id: 'Tersalin', en: 'Copied' },
  navigate: { id: 'navigasi', en: 'navigate' },
  run: { id: 'jalankan', en: 'run' },
  close: { id: 'tutup', en: 'close' },
  groupNav: { id: 'Navigasi', en: 'Navigation' },
  groupLang: { id: 'Bahasa', en: 'Language' },
  groupMusic: { id: 'Musik', en: 'Music' },
  groupOther: { id: 'Lainnya', en: 'More' },
} satisfies Record<string, LocalizedText>;

const GROUP_LABEL: Record<GroupKey, LocalizedText> = {
  nav: TEXT.groupNav,
  lang: TEXT.groupLang,
  music: TEXT.groupMusic,
  other: TEXT.groupOther,
};

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isSubsequence(needle: string, hay: string): boolean {
  let i = 0;
  for (let j = 0; j < hay.length && i < needle.length; j += 1) {
    if (hay[j] === needle[i]) i += 1;
  }
  return i === needle.length;
}

function matches(query: string, hay: string): boolean {
  const tokens = normalize(query).split(' ').filter(Boolean);
  if (tokens.length === 0) return true;
  return tokens.every((tok) => hay.includes(tok) || isSubsequence(tok, hay));
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy fallback */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function scrollToSection(id: string): void {
  if (id === 'top') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

export default function CommandPalette() {
  const { isPlaying, togglePlay, nextTrack, prevTrack, setPlaygroundOpen, setPlayerExpanded } =
    useAudio();
  const { lang, toggleLang, t } = useLanguage();
  const reduceMotion = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [toastVisible, setToastVisible] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<Array<HTMLLIElement | null>>([]);
  const toastTimer = useRef<number | undefined>(undefined);

  const close = useCallback(() => setOpen(false), []);

  const showToast = useCallback(() => {
    setToastVisible(true);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastVisible(false), 2000);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const commands = useMemo<Command[]>(
    () => [
      {
        id: 'nav-top',
        group: 'nav',
        label: { id: 'Ke Atas', en: 'Back to top' },
        icon: ChevronUp,
        hint: '#top',
        run: () => scrollToSection('top'),
      },
      {
        id: 'nav-journey',
        group: 'nav',
        label: { id: 'Perjalanan', en: 'Journey' },
        icon: Compass,
        hint: '#journey',
        run: () => scrollToSection('journey'),
      },
      {
        id: 'nav-showcase',
        group: 'nav',
        label: { id: 'Showcase', en: 'Showcase' },
        icon: LayoutGrid,
        hint: '#showcase',
        run: () => scrollToSection('showcase'),
      },
      {
        id: 'lang-toggle',
        group: 'lang',
        label: {
          id: `Ganti bahasa (aktif: ${lang.toUpperCase()})`,
          en: `Switch language (current: ${lang.toUpperCase()})`,
        },
        icon: Languages,
        hint: 'ID / EN',
        run: toggleLang,
      },
      {
        id: 'music-toggle',
        group: 'music',
        label: isPlaying
          ? { id: 'Jeda musik', en: 'Pause music' }
          : { id: 'Putar musik', en: 'Play music' },
        icon: isPlaying ? Pause : Play,
        hint: isPlaying ? 'Pause' : 'Play',
        keepOpen: true,
        run: togglePlay,
      },
      {
        id: 'music-next',
        group: 'music',
        label: { id: 'Lagu berikutnya', en: 'Next track' },
        icon: SkipForward,
        hint: 'Next',
        keepOpen: true,
        run: nextTrack,
      },
      {
        id: 'music-prev',
        group: 'music',
        label: { id: 'Lagu sebelumnya', en: 'Previous track' },
        icon: SkipBack,
        hint: 'Prev',
        keepOpen: true,
        run: prevTrack,
      },
      {
        id: 'music-player',
        group: 'music',
        label: { id: 'Buka Music Player', en: 'Open Music Player' },
        icon: Music,
        hint: 'Player',
        run: () => setPlayerExpanded(true),
      },
      {
        id: 'music-playground',
        group: 'music',
        label: { id: 'Buka Audio Playground', en: 'Open Audio Playground' },
        icon: SlidersHorizontal,
        hint: 'Playground',
        run: () => setPlaygroundOpen(true),
      },
      {
        id: 'other-ask-cv',
        group: 'other',
        label: { id: 'Buka Ask My CV', en: 'Open Ask My CV' },
        icon: Sparkles,
        hint: 'Chat',
        run: () => {
          window.dispatchEvent(new CustomEvent('rava:open-ask-cv'));
        },
      },
      {
        id: 'other-copy-email',
        group: 'other',
        label: { id: 'Salin email', en: 'Copy email' },
        icon: Mail,
        hint: 'Email',
        run: () => {
          void copyToClipboard(PUBLIC_EMAIL).then((ok) => {
            if (ok) showToast();
          });
        },
      },
    ],
    [
      lang,
      isPlaying,
      toggleLang,
      togglePlay,
      nextTrack,
      prevTrack,
      setPlayerExpanded,
      setPlaygroundOpen,
      showToast,
    ],
  );

  const sections = useMemo(() => {
    return GROUP_ORDER.map((group) => ({
      group,
      items: commands.filter(
        (c) => c.group === group && matches(query, normalize(`${c.label.id} ${c.label.en} ${c.hint}`)),
      ),
    })).filter((s) => s.items.length > 0);
  }, [commands, query]);

  const flat = useMemo(() => sections.flatMap((s) => s.items), [sections]);

  const runCommand = useCallback(
    (cmd: Command) => {
      cmd.run();
      if (!cmd.keepOpen) close();
    },
    [close],
  );

  // Global shortcuts: Ctrl/Cmd+K toggle, Esc close.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        const target = e.target as HTMLElement | null;
        const inField =
          !!target &&
          (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
        if (inField && target !== inputRef.current) return;
        e.preventDefault();
        setOpen((o) => !o);
        return;
      }
      if (e.key === 'Escape') setOpen((o) => (o ? false : o));
    };
    window.addEventListener('keydown', onKeyDown);
    const onOpenEvent = () => setOpen(true);
    window.addEventListener('rava:open-command-palette', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('rava:open-command-palette', onOpenEvent);
    };
  }, []);

  // Reset state and focus input when opened.
  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    const id = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(id);
  }, [open]);

  // Keep the active item visible.
  useEffect(() => {
    itemRefs.current[active]?.scrollIntoView({ block: 'nearest' });
  }, [active, flat.length]);

  const onInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (flat.length) setActive((i) => (i + 1) % flat.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (flat.length) setActive((i) => (i - 1 + flat.length) % flat.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const cmd = flat[active];
      if (cmd) runCommand(cmd);
    } else if (e.key === 'Tab') {
      e.preventDefault();
    }
  };

  const dur = reduceMotion ? 0 : 0.18;
  itemRefs.current = [];
  let flatIndex = -1;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="palette"
            className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: dur }}
          >
            <button
              type="button"
              aria-label={t({ id: 'Tutup palet perintah', en: 'Close command palette' })}
              tabIndex={-1}
              onClick={close}
              className="absolute inset-0 h-full w-full cursor-default bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={t(TEXT.dialogLabel)}
              className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-[#3D0000] bg-black shadow-[0_0_60px_rgba(149,1,1,0.35)]"
              initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.97, y: reduceMotion ? 0 : -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.97, y: reduceMotion ? 0 : -8 }}
              transition={{ duration: dur, ease: 'easeOut' }}
            >
              <div className="flex items-center gap-3 border-b border-[#3D0000] px-4 py-3">
                <Search className="h-4 w-4 shrink-0 text-[#950101]" aria-hidden="true" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActive(0);
                  }}
                  onKeyDown={onInputKeyDown}
                  autoFocus
                  type="text"
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="rava-cmd-list"
                  aria-activedescendant={flat[active] ? `rava-cmd-${flat[active].id}` : undefined}
                  aria-label={t(TEXT.placeholder)}
                  placeholder={t(TEXT.placeholder)}
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full bg-transparent text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none"
                />
                <kbd className="hidden rounded border border-neutral-700 px-1.5 py-0.5 text-[10px] text-neutral-400 sm:block">
                  Esc
                </kbd>
              </div>

              <ul
                id="rava-cmd-list"
                role="listbox"
                aria-label={t(TEXT.dialogLabel)}
                className="max-h-[50vh] overflow-y-auto p-2"
              >
                {flat.length === 0 && (
                  <li role="presentation" className="px-4 py-10 text-center">
                    <p className="text-sm text-neutral-300">{t(TEXT.empty)}</p>
                    <p className="mt-1 text-xs text-neutral-500">{t(TEXT.emptyHint)}</p>
                  </li>
                )}
                {sections.map((section) => (
                  <li key={section.group} role="presentation">
                    <p className="px-3 pb-1 pt-3 text-xs font-medium text-neutral-500">
                      {t(GROUP_LABEL[section.group])}
                    </p>
                    <ul role="presentation">
                      {section.items.map((cmd) => {
                        flatIndex += 1;
                        const index = flatIndex;
                        const isActive = index === active;
                        const Icon = cmd.icon;
                        return (
                          <li
                            key={cmd.id}
                            id={`rava-cmd-${cmd.id}`}
                            role="option"
                            aria-selected={isActive}
                            ref={(el) => {
                              itemRefs.current[index] = el;
                            }}
                            onMouseMove={() => setActive(index)}
                            onClick={() => runCommand(cmd)}
                            className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                              isActive
                                ? 'bg-[#3D0000] text-white'
                                : 'text-neutral-300 hover:bg-neutral-900'
                            }`}
                          >
                            <Icon
                              className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#FF0000]' : 'text-neutral-500'}`}
                              aria-hidden="true"
                            />
                            <span className="flex-1 truncate">{t(cmd.label)}</span>
                            <kbd
                              className={`rounded border px-1.5 py-0.5 text-[10px] ${
                                isActive
                                  ? 'border-[#950101] text-neutral-200'
                                  : 'border-neutral-800 text-neutral-500'
                              }`}
                            >
                              {isActive ? 'Enter' : cmd.hint}
                            </kbd>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                ))}
              </ul>

              <div className="flex items-center gap-4 border-t border-[#3D0000] px-4 py-2 text-[11px] text-neutral-500">
                <span className="flex items-center gap-1">
                  <ArrowUp className="h-3 w-3" aria-hidden="true" />
                  <ArrowDown className="h-3 w-3" aria-hidden="true" />
                  {t(TEXT.navigate)}
                </span>
                <span className="flex items-center gap-1">
                  <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
                  {t(TEXT.run)}
                </span>
                <span className="ml-auto">Esc {t(TEXT.close)}</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toastVisible && (
          <motion.div
            key="toast"
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#950101] bg-black px-4 py-2 text-sm text-neutral-100 shadow-[0_0_24px_rgba(255,0,0,0.25)]"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
            transition={{ duration: dur }}
          >
            <Check className="h-4 w-4 text-[#FF0000]" aria-hidden="true" />
            {t(TEXT.copied)}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
