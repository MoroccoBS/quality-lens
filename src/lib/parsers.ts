import { parseTitle } from "@/lib/media-checkers"
import type { MediaInfo } from "@/types"
import { SITE_CONFIGS } from "@/types"

/**
 * Parses media listings from uhdmovies.rip, supporting both movies and TV shows.
 */
function parseUhdMovies(): MediaInfo[] {
  const results: MediaInfo[] = []
  // The selector remains broad, as both movies and shows are in <p> tags within .entry-content
  const listingElements = document.querySelectorAll(".entry-content p")
  const siteConfig = SITE_CONFIGS.uhdmovies

  console.log("UHD Movies Listing Elements Found:", listingElements.length)

  listingElements.forEach((element, index) => {
    const elementText = (element as HTMLElement).innerText.trim()
    console.log("Processing Element:", elementText)
    if (!elementText) return // Skip empty paragraphs

    let title = ""
    let sizeInGB = 0

    // --- PATTERN 1: TV Show Parsing ---
    // Show listings have a size per episode, e.g., "[600 MB/E]" or "[4.5 GB/E]"
    const showSizeRegex = /\[([\d.]+)\s*(GB|MB)\/E\]/i
    const showMatch = elementText.match(showSizeRegex)

    if (showMatch) {
      console.log("Detected TV Show Pattern:", elementText)
      const sizeValue = parseFloat(showMatch[1])
      const sizeUnit = showMatch[2].toLowerCase()

      // Normalize size to GB. The AI will compare per-episode sizes.
      sizeInGB = sizeUnit === "mb" ? sizeValue / 1024 : sizeValue

      // The title is the text content of the paragraph, with the size part removed.
      title = elementText.replace(showSizeRegex, "").trim()
    }
    // --- PATTERN 2: Movie Parsing (Fallback) ---
    // Movie listings use a structure with <strong> and multiple <span> tags
    else {
      const strongElement = element.querySelector("strong")
      const spans = strongElement?.querySelectorAll("span")

      // A typical movie listing has at least 3 spans for title, quality, and size.
      if (strongElement && spans && spans.length >= 3) {
        console.log("Detected Movie Pattern:", elementText)

        // Title is usually in the first span
        const movieTitle = spans[0]?.innerText

        // Size is often in the third span
        const sizeText = spans[2]?.innerText
        const sizeMatch = sizeText?.match(/([\d.]+)/)

        if (movieTitle && sizeMatch) {
          title = movieTitle
          sizeInGB = parseFloat(sizeMatch[1])
        }
      }
    }

    // If we failed to parse a title or size, skip this element
    if (!title || sizeInGB === 0) {
      return
    }

    // --- Common Logic for both Movies and Shows ---

    // Create a unique ID to find this element later for highlighting
    const uniqueId = `media-item-uhd-${index}`
    ;(element as HTMLElement).dataset.mediaId = uniqueId

    // Use our centralized checker to get media attributes
    const attributes = parseTitle(title)

    // Filter out resolutions not supported or desired for this site
    if (!siteConfig.supportedResolutions.includes(attributes.resolution)) {
      console.log(`Skipping unsupported resolution: ${attributes.resolution}`)
      return
    }

    results.push({
      id: uniqueId,
      sizeInGB,
      title,
      ...attributes,
    })
  })

  console.log("UHD Movies Parsing Complete. Found items:", results.length)
  return results
}

/**
 * Parses media listings from nyaa.si.
 */
function parseNyaaSi(): MediaInfo[] {
  const results: MediaInfo[] = []
  // Nyaa uses a table structure
  const listingRows = document.querySelectorAll("table.torrent-list tbody tr")

  listingRows.forEach((row, index) => {
    // Nyaa titles are usually in the second column, in a link
    const titleElement = row.querySelector<HTMLAnchorElement>("td:nth-child(2) a:not(.comment-count)")
    const sizeElement = row.querySelector("td:nth-child(4)") // Size column

    if (!titleElement || !sizeElement) return

    const title = titleElement.innerText
    const sizeText = (sizeElement as HTMLElement).innerText // e.g., "1.4 GiB"
    let sizeInGB = 0

    const sizeMatch = sizeText.match(/([\d.]+)\s*(KiB|MiB|GiB|TiB)/i)
    if (sizeMatch) {
      const value = parseFloat(sizeMatch[1])
      const unit = sizeMatch[2].toLowerCase()
      if (unit === "gib") sizeInGB = value
      else if (unit === "mib") sizeInGB = value / 1024
      else if (unit === "tib") sizeInGB = value * 1024
      else if (unit === "kib") sizeInGB = value / (1024 * 1024)
    }

    if (!title || sizeInGB === 0) return

    const uniqueId = `media-item-nyaa-${index}`
    ;(row as HTMLElement).dataset.mediaId = uniqueId

    const attributes = parseTitle(title)

    // Nyaa supports all resolutions, so no filtering needed
    // But we could add specific filtering logic here if needed

    results.push({
      id: uniqueId,
      sizeInGB,
      title,
      ...attributes,
    })
  })

  return results
}

// The host switcher and utility functions
export function getParserForHost(hostname: string): (() => MediaInfo[]) | null {
  // Match uhdmovies with any top-level domain (e.g. uhdmovies.rip, uhdmovies.tube, uhdmovies.email, uhdmovies.cat)
  const uhdRegex = /(^|\.)uhdmovies\.[^.]+$/i
  if (uhdRegex.test(hostname)) {
    console.log("Matched uhdmovies parser")
    return parseUhdMovies
  }

  // Match nyaa.si and its subdomains
  const nyaaRegex = /(^|\.)nyaa\.si$/i
  if (nyaaRegex.test(hostname)) {
    return parseNyaaSi
  }
  return null
}

/**
 * Get site configuration for a hostname
 */
export function getSiteConfigForHost(hostname: string): (typeof SITE_CONFIGS)[keyof typeof SITE_CONFIGS] | null {
  const uhdRegex = /(^|\.)uhdmovies\.[^.]+$/i
  if (uhdRegex.test(hostname)) {
    return SITE_CONFIGS.uhdmovies
  }

  const nyaaRegex = /(^|\.)nyaa\.si$/i
  if (nyaaRegex.test(hostname)) {
    return SITE_CONFIGS.nyaa
  }

  return null
}
