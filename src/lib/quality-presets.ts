import type { UserPreferences } from "@/types"

export interface QualityPreset {
  id: string
  name: string
  description: string
  icon: string
  preferences: UserPreferences
  useCase: string
}

export const QUALITY_PRESETS: QualityPreset[] = [
  {
    description: "Perfect balance of quality and file size for watching movies",
    icon: "🎬",
    id: "movie-night",
    name: "Movie Night",
    preferences: {
      maxSizeGB: 15,
      preferDualAudio: false,
      preferredCodec: "x265",
      preferredHdr: "hdr",
      preferredResolution: "1080p",
      preferredSubtitles: "english",
      prioritizeSize: true,
    },
    useCase: "Great for streaming to TV or large screen viewing",
  },
  {
    description: "Maximum quality preservation for long-term storage",
    icon: "💎",
    id: "archive-quality",
    name: "Archive Quality",
    preferences: {
      maxSizeGB: -1, // No limit
      preferDualAudio: true,
      preferredCodec: "x265",
      preferredHdr: "dv",
      preferredResolution: "4k",
      preferredSubtitles: "multi",
      prioritizeSize: false,
    },
    useCase: "Best quality for collectors and archival purposes",
  },
  {
    description: "Optimized for smaller screens and limited storage",
    icon: "📱",
    id: "mobile-friendly",
    name: "Mobile/Laptop",
    preferences: {
      maxSizeGB: 5,
      preferDualAudio: false,
      preferredCodec: "x264",
      preferredHdr: "sdr",
      preferredResolution: "720p",
      preferredSubtitles: "english",
      prioritizeSize: true,
    },
    useCase: "Perfect for mobile devices and limited bandwidth",
  },
  {
    description: "Fast downloads with good quality for immediate viewing",
    icon: "⚡",
    id: "streaming-optimized",
    name: "Streaming",
    preferences: {
      maxSizeGB: 8,
      preferDualAudio: false,
      preferredCodec: "x264",
      preferredHdr: "sdr",
      preferredResolution: "1080p",
      preferredSubtitles: "english",
      prioritizeSize: true,
    },
    useCase: "Quick downloads with acceptable quality",
  },
  {
    description: "Tailored for anime content with dual audio preference",
    icon: "🎌",
    id: "anime-enthusiast",
    name: "Anime",
    preferences: {
      maxSizeGB: 12,
      preferDualAudio: true,
      preferredCodec: "x265",
      preferredHdr: "sdr",
      preferredResolution: "1080p",
      preferredSubtitles: "multi",
      prioritizeSize: true,
    },
    useCase: "Optimized for anime with Japanese/English audio tracks",
  },
  {
    description: "Minimal data usage while maintaining watchable quality",
    icon: "💾",
    id: "bandwidth-saver",
    name: "Data Saver",
    preferences: {
      maxSizeGB: 3,
      preferDualAudio: false,
      preferredCodec: "x265",
      preferredHdr: "sdr",
      preferredResolution: "720p",
      preferredSubtitles: "english",
      prioritizeSize: true,
    },
    useCase: "For limited internet connections or storage",
  },
]

export function getPresetById(id: string): QualityPreset | undefined {
  return QUALITY_PRESETS.find(preset => preset.id === id)
}

export function applyPreset(preset: QualityPreset): UserPreferences {
  return { ...preset.preferences }
}

// Custom preset management
export interface CustomPreset extends Omit<QualityPreset, "id"> {
  id: string
  isCustom: true
  createdAt: number
}

export async function saveCustomPreset(preset: Omit<CustomPreset, "id" | "isCustom" | "createdAt">): Promise<void> {
  const customPreset: CustomPreset = {
    ...preset,
    createdAt: Date.now(),
    id: `custom-${Date.now()}`,
    isCustom: true,
  }

  const stored = await browser.storage.local.get("customPresets")
  const customPresets = stored.customPresets || []

  await browser.storage.local.set({
    customPresets: [...customPresets, customPreset],
  })
}

export async function loadCustomPresets(): Promise<CustomPreset[]> {
  const stored = await browser.storage.local.get("customPresets")
  return stored.customPresets || []
}

export async function deleteCustomPreset(id: string): Promise<void> {
  const stored = await browser.storage.local.get("customPresets")
  const customPresets = (stored.customPresets || []).filter((p: CustomPreset) => p.id !== id)

  await browser.storage.local.set({ customPresets })
}
