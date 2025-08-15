export const tooltipContent = {
  codec: {
    description:
      "Choose the video compression format. More efficient codecs provide better quality at smaller file sizes.",
    options: {
      av1: "AV1 - Most efficient, smallest files, requires modern hardware",
      unknown: "Any codec - Let the analyzer choose based on other preferences",
      x264: "x264/AVC - Most compatible, larger files but works on all devices",
      x265: "x265/HEVC - Very efficient, good balance of compatibility and size",
    },
    title: "Video Codec",
  },
  dualAudio: {
    description: "Prefer releases with multiple audio language tracks (e.g., English + Japanese for anime).",
    title: "Dual Audio Preference",
  },
  hdr: {
    description: "Select your HDR preference for enhanced color and brightness range.",
    options: {
      dv: "Dolby Vision - Premium HDR with best color accuracy and brightness",
      hdr: "HDR10/HDR10+ - Standard HDR with improved colors and contrast",
      sdr: "Standard Dynamic Range - Compatible with all displays, smaller files",
    },
    title: "HDR (High Dynamic Range)",
  },
  maxSize: {
    description: "Set a limit on file size to manage storage space and download time.",
    options: {
      "5": "5 GB - Small files, good for limited storage",
      "10": "10 GB - Good balance for most movies",
      "15": "15 GB - Higher quality movies",
      "20": "20 GB - High quality with good detail",
      "30": "30 GB - Premium quality for larger screens",
      "50": "50 GB - Near-lossless quality",
      "100": "100 GB - Maximum quality preservation",
      "999": "No limit - Prioritize quality over file size",
      auto: "Best size for quality - Algorithm determines optimal size",
    },
    title: "Maximum File Size",
  },
  prioritizeSize: {
    description:
      "When multiple quality options are similar, prefer the smaller file size over marginally better quality.",
    title: "Size Priority",
  },
  resolution: {
    description:
      "Choose the maximum video resolution you prefer. Higher resolutions offer better quality but larger file sizes.",
    options: {
      "4k": "Ultra HD - Best quality for large screens, very large files",
      "720p": "HD - Good quality with smaller files, ideal for mobile/slower connections",
      "1080p": "Full HD - Great balance of quality and file size for most users",
      sd: "Standard Definition - Smallest files, acceptable for older content",
      unknown: "Any resolution - Let the analyzer choose the best option",
    },
    title: "Video Resolution",
  },
  subtitles: {
    description: "Select your preferred subtitle language options.",
    options: {
      english: "English only - English subtitles included",
      multi: "Multi-language - Multiple subtitle tracks available",
      none: "No preference - Don't prioritize subtitle availability",
    },
    title: "Subtitle Preference",
  },
} as const
