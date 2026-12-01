export type Language = 'id' | 'en'

export interface LocalizedText {
  id: string
  en: string
}

export interface SocialLink {
  id: string
  label: string
  handle: string
  url: string
  category: 'social' | 'contact' | 'code'
  isPlaceholder?: boolean
}

export interface StatItem {
  value: string
  label: LocalizedText
}

export interface EducationItem {
  period: string
  institution: string
  program: LocalizedText
  highlight?: LocalizedText
}

export interface ExperienceItem {
  index: string
  period: string
  role: LocalizedText
  organization: string
  summary: LocalizedText
  tags: string[]
}

export interface ResearchItem {
  index: string
  title: LocalizedText
  context: LocalizedText
  description: LocalizedText
  status: LocalizedText
}

export interface PortfolioItem {
  id: string
  index: string
  title: LocalizedText
  category: LocalizedText
  summary: LocalizedText
  impact: LocalizedText
  tags: string[]
  url?: string
  isPlaceholder?: boolean
}

export type CreativeLabCategory = 'excel' | 'financial-web' | 'tiktok'

export interface CreativeLabItem {
  id: string
  index: string
  category: CreativeLabCategory
  title: LocalizedText
  subtitle: LocalizedText
  description: LocalizedText
  highlights: LocalizedText[]
  actionLabel: LocalizedText
  url: string
  embedHint?: string
  isPlaceholder?: boolean
}

export interface TrackItem {
  id: string
  title: string
  artist: string
  mood: LocalizedText
  durationLabel: string
  bpm: number
  /** Opsional: isi '/audio/nama-file.mp3' di folder public/audio/ */
  audioUrl?: string
  /** Opsional: tautan eksternal ke Spotify/YouTube lagu aslinya */
  externalUrl?: string
  /** Frekuensi dasar untuk fallback Web Audio synth jika audioUrl belum diisi */
  synthChordHz: number[]
}

export interface AssistantKnowledgeItem {
  id: string
  keywords: string[]
  questionSample: LocalizedText
  answer: LocalizedText
}
