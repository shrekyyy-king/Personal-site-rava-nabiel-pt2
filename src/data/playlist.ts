import fileOverride from './override.json'
import type { TrackItem } from '../types/portfolio'

export const STORAGE_PLAYLIST_KEY = 'rava_hub_playlist_v1'

function readPublishedPlaylist(): TrackItem[] | null {
  const list = (fileOverride as unknown as { playlist?: TrackItem[] }).playlist
  return Array.isArray(list) && list.length > 0 ? list : null
}

function readPlaylistOverride(): TrackItem[] | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STORAGE_PLAYLIST_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as TrackItem[]
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null
  } catch {
    return null
  }
}

/**
 * Playlist berkonsep "Curated Viral & Late-Night Vibes".
 * - Jika ingin memutar file MP3 asli, taruh file di `public/audio/track-1.mp3` lalu isi `audioUrl`.
 * - Jika `audioUrl` dikosongkan, AudioEngine otomatis menghasilkan ambient groove Web Audio
 *   yang nyata dan menggerakkan Vinyl + Visualizer tanpa error hak cipta di GitHub.
 */
export const PLAYLIST: TrackItem[] = readPlaylistOverride() ?? readPublishedPlaylist() ?? [
  {
    id: 'track-1',
    title: 'Midnight Crimson (Viral Lo-Fi Edit)',
    artist: 'Curated Session · 01',
    mood: { id: 'Viral Late-Night Chill', en: 'Viral Late-Night Chill' },
    durationLabel: '03:18',
    bpm: 88,
    // TODO: Opsional isi '/audio/lagu-1.mp3' & link Spotify/YouTube lagu viral pilihanmu
    externalUrl: 'https://open.spotify.com',
    synthChordHz: [146.83, 174.61, 220.0, 261.63],
  },
  {
    id: 'track-2',
    title: 'Velvet Echoes (Trending R&B Groove)',
    artist: 'Curated Session · 02',
    mood: { id: 'Smooth & Moody', en: 'Smooth & Moody' },
    durationLabel: '02:54',
    bpm: 96,
    externalUrl: 'https://open.spotify.com',
    synthChordHz: [130.81, 164.81, 196.0, 246.94],
  },
  {
    id: 'track-3',
    title: 'Noir Empathy (Focus Ambient)',
    artist: 'Curated Session · 03',
    mood: { id: 'Deep Focus & Study', en: 'Deep Focus & Study' },
    durationLabel: '03:42',
    bpm: 78,
    externalUrl: 'https://open.spotify.com',
    synthChordHz: [110.0, 130.81, 164.81, 196.0],
  },
]
