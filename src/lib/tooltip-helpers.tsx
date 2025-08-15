import { tooltipContent } from "@/lib/tooltip-content"

// Helper function to format option descriptions for tooltips
export function formatTooltipOptions(options: Record<string, string>) {
  return Object.entries(options).reduce(
    (acc, [key, value]) => {
      // Format the key for display
      let displayKey = key
      switch (key) {
        case "4k":
          displayKey = "4K"
          break
        case "1080p":
          displayKey = "1080p"
          break
        case "720p":
          displayKey = "720p"
          break
        case "sd":
          displayKey = "SD"
          break
        case "unknown":
          displayKey = "Any"
          break
        case "dv":
          displayKey = "Dolby Vision"
          break
        case "hdr":
          displayKey = "HDR10/HDR10+"
          break
        case "sdr":
          displayKey = "SDR"
          break
        case "av1":
          displayKey = "AV1"
          break
        case "x265":
          displayKey = "x265/HEVC"
          break
        case "x264":
          displayKey = "x264/AVC"
          break
        case "multi":
          displayKey = "Multi-language"
          break
        case "english":
          displayKey = "English only"
          break
        case "none":
          displayKey = "No preference"
          break
        case "auto":
          displayKey = "Auto"
          break
        case "5":
          displayKey = "5 GB"
          break
        case "10":
          displayKey = "10 GB"
          break
        case "15":
          displayKey = "15 GB"
          break
        case "20":
          displayKey = "20 GB"
          break
        case "30":
          displayKey = "30 GB"
          break
        case "50":
          displayKey = "50 GB"
          break
        case "100":
          displayKey = "100 GB"
          break
        case "999":
          displayKey = "No limit"
          break
      }

      acc[displayKey] = value
      return acc
    },
    {} as Record<string, string>,
  )
}

// Export tooltip content with proper formatting
export const formattedTooltipContent = {
  codec: {
    ...tooltipContent.codec,
    options: formatTooltipOptions(tooltipContent.codec.options),
  },
  dualAudio: tooltipContent.dualAudio,
  hdr: {
    ...tooltipContent.hdr,
    options: formatTooltipOptions(tooltipContent.hdr.options),
  },
  maxSize: {
    ...tooltipContent.maxSize,
    options: formatTooltipOptions(tooltipContent.maxSize.options),
  },
  prioritizeSize: tooltipContent.prioritizeSize,
  resolution: {
    ...tooltipContent.resolution,
    options: formatTooltipOptions(tooltipContent.resolution.options),
  },
  subtitles: {
    ...tooltipContent.subtitles,
    options: formatTooltipOptions(tooltipContent.subtitles.options),
  },
}
