# Rava Nabiel Personal Hub — Blueprint & Handoff

## Sudah Selesai Dibangun (Siap Pakai)
- Config & Deploy: `package.json`, `vite.config.ts`, `tsconfig.json`, `tailwind.config.js`, `postcss.config.js`, `index.html`, `src/index.css`, `.github/workflows/deploy.yml`
- Kontrak Tipe: `src/types/portfolio.ts`
- Data Bilingual & Publik-Safe: `src/data/content.ts`, `src/data/playlist.ts`
- Context Global: `src/context/LanguageContext.tsx`, `src/context/AudioContext.tsx` (Web Audio API + `AnalyserNode` + fallback synth)
- Core UI Shell: `src/components/core/TopBar.tsx`, `src/components/core/HeroHub.tsx`, `src/components/core/FooterSection.tsx`
- Showcase & CV (`src/components/showcase/`):
  - `JourneySection.tsx` (Research & Fieldwork, Education & Core Skills, DPM Leadership Timeline `01–05`, Crimson Gradient Manifesto Card)
  - `DualShowcase.tsx` (Tab 1: Career & Psychology Portfolio · Tab 2: Creative Lab Excel / Financial Web / TikTok + filter + modal detail)
- App Entry: `src/App.tsx` (termasuk shortcut `Ctrl+K` / `Cmd+K`)

## Sisa Modul untuk Diteruskan oleh Tim Claude (`src/components/interactive/`)
1. **Gelombang A (Audio UI):**
   - `MusicPlayerDrawer.tsx` — Floating mini player / drawer yang bisa dibuka jadi Vinyl Turntable berputar + Spectrum Visualizer real-time via `useAudio().getFrequencyData()`.
   - `AudioPlayground.tsx` — Full-screen canvas (`isPlaygroundOpen`) berisi partikel & gelombang crimson-monokrom yang bereaksi terhadap frekuensi audio & gerakan mouse.
2. **Gelombang B (Power-User & AI Concierge + Wiring Final):**
   - `CommandPalette.tsx` — Command bar `Ctrl+K` / `Cmd+K` lengkap (lompat section, toggle bahasa ID/EN, kontrol musik, buka Playground, buka Ask My CV, salin email).
   - `AskMyCvDrawer.tsx` — Drawer chat AI 100% client-side berbasis `ASSISTANT_KNOWLEDGE` + fallback pintar dari `content.ts`, lengkap dengan *suggested questions*.
   - Update `src/App.tsx` untuk menyambungkan keempat komponen di atas.
