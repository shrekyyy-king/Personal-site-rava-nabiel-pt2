# Rava Nabiel Personal Hub — Blueprint & Handoff

## Sudah Selesai Dibangun (Pondasi)
- Config & Deploy: `package.json`, `vite.config.ts`, `tsconfig.json`, `tailwind.config.js`, `.github/workflows/deploy.yml`
- Kontrak Tipe: `src/types/portfolio.ts`
- Data Bilingual & Publik-Safe: `src/data/content.ts`, `src/data/playlist.ts`
- Context Global: `src/context/LanguageContext.tsx`, `src/context/AudioContext.tsx` (Web Audio API + `AnalyserNode` + fallback synth)
- Core UI Shell: `src/components/core/TopBar.tsx`, `src/components/core/HeroHub.tsx`, `src/components/core/FooterSection.tsx`, `src/App.tsx`

## Sisa Modul untuk Diteruskan oleh Tim Claude
1. **Wave 2 (`src/components/showcase/`)**:
   - `JourneySection.tsx` (Education, Research & Fieldwork, DPM Timeline `01–05`, Core Skills, Manifesto Card `#3D0000 -> #950101`)
   - `DualShowcase.tsx` (Tab 1: Career & Psychology Portfolio · Tab 2: Creative Lab untuk Excel, Financial Web, TikTok + modal preview)
2. **Wave 3 (`src/components/interactive/`)**:
   - `MusicPlayerDrawer.tsx` (Floating pill / Vinyl Turntable + Spectrum Visualizer real-time via `useAudio().getFrequencyData()`)
   - `AudioPlayground.tsx` (Full-screen canvas partikel & gelombang crimson-noir reaktif terhadap audio & mouse)
   - `CommandPalette.tsx` (`Ctrl+K` / `Cmd+K` navigasi cepat, toggle bahasa, kontrol musik, buka AI & Playground)
   - `AskMyCvDrawer.tsx` (AI Concierge 100% client-side berbasis `ASSISTANT_KNOWLEDGE` + fallback pintar atas `content.ts`)
3. **Integrasi**: Sambungkan komponen-komponen tersebut di `src/App.tsx` menggantikan slot komentar.
