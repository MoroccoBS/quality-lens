export type Resolution = "4k" | "1080p" | "720p" | "sd" | "unknown"
export type HdrType = "dv" | "hdr" | "sdr"
export type VideoCodec = "x265" | "x264" | "av1" | "unknown"
export type SubtitleType = "multi" | "english" | "none"

/**
 * A comprehensive object containing all parsed media attributes from a title.
 */
export interface MediaAttributes {
  resolution: Resolution
  hdr: HdrType
  codec: VideoCodec
  isDualAudio: boolean
  subtitles: SubtitleType
}

/**
 * Media info returned by parsers
 */
export interface MediaInfo {
  id: string // Unique identifier for the DOM element
  title: string
  sizeInGB: number
  resolution: Resolution
  hdr: HdrType
  codec: VideoCodec
  isDualAudio: boolean
  subtitles: SubtitleType
}

/**
 * User preferences for quality analysis
 */
export interface UserPreferences {
  preferredResolution: Resolution
  preferredHdr: HdrType
  preferredCodec: VideoCodec
  preferDualAudio: boolean
  preferredSubtitles: SubtitleType
  maxSizeGB: number // -1 for auto (best size for quality), positive numbers for specific limits
  prioritizeSize: boolean
}

/**
 * Site-specific configurations
 */
export interface SiteConfig {
  name: string
  hostname: string
  supportedResolutions: Resolution[]
  supportsDualAudio: boolean
  supportsSubtitleInfo: boolean
  supportsHDR: boolean
}

/**
 * Predefined site configurations
 */
export const SITE_CONFIGS: Record<string, SiteConfig> = {
  nyaa: {
    hostname: "nyaa.si",
    name: "Nyaa.si",
    supportedResolutions: ["4k", "1080p", "720p", "sd", "unknown"], // All resolutions
    supportsDualAudio: true,
    supportsHDR: true,
    supportsSubtitleInfo: true, // Nyaa has detailed subtitle information
  },
  uhdmovies: {
    hostname: "uhdmovies",
    name: "UHD Movies",
    supportedResolutions: ["4k", "1080p", "unknown"], // No 720p/SD for UHD Movies
    supportsDualAudio: false, // always have english (or main language) + hindi
    supportsHDR: true,
    supportsSubtitleInfo: false, // UHD Movies doesn't typically have detailed subtitle info
  },
}
