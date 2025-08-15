import type { HdrType, MediaAttributes, Resolution, SubtitleType, VideoCodec } from "@/types"

/**
 * Checks for video resolution (4K, 1080p, 720p).
 * The order of checks is important (4K > 1080p > 720p) to avoid false positives.
 */
function checkResolution(title: string): Resolution {
  if (/\b(2160p|4k|uhd)\b/i.test(title)) return "4k"
  if (/\b(1080p|fhd)\b/i.test(title)) return "1080p"
  if (/\b(720p|hd)\b/i.test(title)) return "720p"
  if (/\b(480p|sd|dvdrip)\b/i.test(title)) return "sd"
  return "unknown"
}

/**
 * Checks for HDR format (Dolby Vision, HDR).
 * Checks for DV first as it's a more specific type of HDR.
 */
function checkHdr(title: string): HdrType {
  if (/\b(dolby[- ]?vision|dv)\b/i.test(title)) return "dv"
  if (/\b(hdr10\+?|hdr)\b/i.test(title)) return "hdr"
  return "sdr"
}

/**
 * Checks for video codec (x265/HEVC, x264/AVC).
 */
function checkCodec(title: string): VideoCodec {
  if (/\b(x265|h265|hevc)\b/i.test(title)) return "x265"
  if (/\b(x264|h264|avc)\b/i.test(title)) return "x264"
  if (/\b(av1)\b/i.test(title)) return "av1"
  return "unknown"
}

/**
 * Checks for dual audio tracks.
 */
function isDualAudio(title: string): boolean {
  return /\b(dual[- ]?audio|d-audio)\b/i.test(title)
}

/**
 * Checks for subtitle information, common on sites like Nyaa.si.
 */
function checkSubtitles(title: string): SubtitleType {
  if (/multi(ple)?[- ]?(lang|sub)/i.test(title)) return "multi"
  if (/eng(lish)?[- ]?sub/i.test(title)) return "english"
  return "none"
}

// --- Main Parsing Function ---

/**
 * Parses a media title string and returns a structured object of its attributes.
 * This is the primary function you'll use in your site-specific parsers.
 * @param title The media title string to analyze.
 * @returns A MediaAttributes object.
 */
export function parseTitle(title: string): MediaAttributes {
  return {
    codec: checkCodec(title),
    hdr: checkHdr(title),
    isDualAudio: isDualAudio(title),
    resolution: checkResolution(title),
    subtitles: checkSubtitles(title),
  }
}
