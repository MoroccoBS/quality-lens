// src/entrypoints/content.ts
import { getParserForHost } from "@/lib/parsers"
import type { UserPreferences } from "@/types"

interface AnalysisCompletePayload {
  recommendedId?: string
  error?: string
  reason?: string
  score?: number
}

export default defineContentScript({
  main() {
    // biome-ignore lint: debug message for development
    console.log("Media Quality Analyzer content script loaded.")

    // Listen for messages from popup and background script
    browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (message.type === "TEST_PARSERS") {
        const result = testParsers()
        sendResponse(result)
        return true // Keep message channel open for async response
      }

      if (message.type === "ANALYZE_WITH_PREFERENCES") {
        const result = analyzeWithPreferences(message.preferences)
        console.log("Analysis result:", result)
        sendResponse(result)
        return true // Keep message channel open for async response
      }

      if (message.type === "ANALYSIS_COMPLETE") {
        handleAnalysisComplete(message.payload)
        sendResponse({ success: true })
        return true
      }
    })

    // Auto-parse on page load (commented out for now)
    // const parser = getParserForHost(window.location.hostname)
    // if (!parser) return

    // const mediaListings = parser()
    // if (mediaListings.length > 0) {
    //   // Send structured data to the background script for analysis
    //   browser.runtime.sendMessage({
    //     payload: {
    //       listings: mediaListings,
    //       // You can also send user preferences if they are stored and needed
    //     },
    //     type: "ANALYZE_MEDIA",
    //   })
    // }

    function testParsers() {
      const parser = getParserForHost(window.location.hostname)

      if (!parser) {
        return {
          count: 0,
          error: `No parser available for ${window.location.hostname}. Supported sites: uhdmovies.*, nyaa.si`,
        }
      }

      try {
        const mediaListings = parser()
        // Development debugging - remove in production
        // biome-ignore lint: debugging parser output during development
        console.log("Parsed media listings:", mediaListings)

        return {
          count: mediaListings.length,
          items: mediaListings.slice(0, 5).map(item => ({
            id: item.id,
            sizeInGB: item.sizeInGB,
            title: item.title,
          })),
          sample: mediaListings.length > 0 ? mediaListings[0].title : undefined,
          site: window.location.hostname,
        }
      } catch (error) {
        console.error("Parser error:", error)
        return {
          count: 0,
          error: `Parser failed: ${error instanceof Error ? error.message : "Unknown error"}`,
        }
      }
    }

    function analyzeWithPreferences(preferences: UserPreferences) {
      const parser = getParserForHost(window.location.hostname)

      if (!parser) {
        return {
          count: 0,
          error: `No parser available for ${window.location.hostname}. Supported sites: uhdmovies.*, nyaa.si`,
        }
      }

      try {
        const mediaListings = parser()
        // Development debugging - remove in production
        // biome-ignore lint: debugging parser output during development
        console.log("Parsed media listings with preferences:", mediaListings)

        if (mediaListings.length === 1) {
          console.log("Only one media listing found; skipping analysis.")
          handleAnalysisComplete({ recommendedId: mediaListings[0].id })

          return {
            count: 1,
            items: mediaListings.map(item => ({
              codec: item.codec,
              hdr: item.hdr,
              id: item.id,
              isDualAudio: item.isDualAudio,
              resolution: item.resolution,
              sizeInGB: item.sizeInGB,
              subtitles: item.subtitles,
              title: item.title,
            })),
            message: "Only one media listing found; no analysis needed.",
            sample: mediaListings[0].title,
            site: window.location.hostname,
          }
        }

        if (mediaListings.length > 0) {
          // Send structured data to the background script for analysis
          browser.runtime
            .sendMessage({
              payload: {
                hostname: window.location.hostname,
                listings: mediaListings,
                preferences: preferences,
              },
              type: "ANALYZE_MEDIA",
            })
            .catch(error => {
              console.error("Failed to send analysis request:", error)
              showErrorNotification("Failed to send analysis request to background script")
            })
        }

        return {
          count: mediaListings.length,
          items: mediaListings.slice(0, 5).map(item => ({
            codec: item.codec,
            hdr: item.hdr,
            id: item.id,
            isDualAudio: item.isDualAudio,
            resolution: item.resolution,
            sizeInGB: item.sizeInGB,
            subtitles: item.subtitles,
            title: item.title,
          })),
          message: "Analysis sent to background script for processing",
          sample: mediaListings.length > 0 ? mediaListings[0].title : undefined,
          site: window.location.hostname,
        }
      } catch (error) {
        console.error("Parser error:", error)
        return {
          count: 0,
          error: `Parser failed: ${error instanceof Error ? error.message : "Unknown error"}`,
        }
      }
    }

    function highlightRecommendedItem(itemId: string) {
      // Find the element with the recommended ID
      const element = document.querySelector(`[data-media-id="${itemId}"]`)
      if (element) {
        const htmlElement = element as HTMLElement
        // Add highlighting styles
        htmlElement.style.border = "3px solid #10b981"
        htmlElement.style.backgroundColor = "rgba(16, 185, 129, 0.1)"
        htmlElement.style.borderRadius = "8px"
        htmlElement.style.padding = "8px"

        // Scroll to the element
        element.scrollIntoView({
          behavior: "smooth",
          block: "center",
        })

        // Optional: Add a visual indicator
        const indicator = document.createElement("div")
        indicator.textContent = "🎯 Recommended"
        indicator.style.cssText = `
          position: absolute;
          top: -10px;
          right: -10px;
          background: #10b981;
          color: white;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: bold;
          z-index: 1000;
        `

        // Position the parent element relatively if needed
        if (getComputedStyle(element).position === "static") {
          htmlElement.style.position = "relative"
        }

        element.appendChild(indicator)

        // Remove highlighting after 10 seconds
        setTimeout(() => {
          htmlElement.style.border = ""
          htmlElement.style.backgroundColor = ""
          htmlElement.style.borderRadius = ""
          htmlElement.style.padding = ""
          if (indicator.parentNode) {
            indicator.remove()
          }
        }, 10000)
      }
    }

    function handleAnalysisComplete(payload: AnalysisCompletePayload) {
      // biome-ignore lint: debugging analysis response during development
      console.log("Analysis complete:", payload)

      if (payload.recommendedId) {
        // Highlight the recommended item
        highlightRecommendedItem(payload.recommendedId)

        // Show a notification about the recommendation
        showRecommendationNotification(payload)
      } else if (payload.error) {
        // Show error notification
        showErrorNotification(payload.error)
      } else {
        // Show no recommendation found notification
        showNoRecommendationNotification()
      }
    }

    function showRecommendationNotification(payload: AnalysisCompletePayload) {
      const notification = document.createElement("div")
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #10b981;
        color: white;
        padding: 16px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        max-width: 300px;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 14px;
        line-height: 1.4;
      `

      notification.innerHTML = `
        <div style="font-weight: bold; margin-bottom: 8px;">
          🎯 Best Option Found!
        </div>
        <div>
          We've highlighted the best quality-to-size ratio based on your preferences.
        </div>
        ${payload.reason ? `<div style="margin-top: 8px; font-size: 12px; opacity: 0.9;">Reason: ${payload.reason}</div>` : ""}
      `

      document.body.appendChild(notification)

      // Auto-remove after 8 seconds
      setTimeout(() => {
        if (notification.parentNode) {
          notification.remove()
        }
      }, 8000)

      // Allow manual close
      notification.addEventListener("click", () => {
        if (notification.parentNode) {
          notification.remove()
        }
      })
    }

    function showErrorNotification(error: string) {
      const notification = document.createElement("div")
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ef4444;
        color: white;
        padding: 16px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        max-width: 300px;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 14px;
        line-height: 1.4;
      `

      notification.innerHTML = `
        <div style="font-weight: bold; margin-bottom: 8px;">
          ❌ Analysis Error
        </div>
        <div>${error}</div>
      `

      document.body.appendChild(notification)

      setTimeout(() => {
        if (notification.parentNode) {
          notification.remove()
        }
      }, 6000)

      notification.addEventListener("click", () => {
        if (notification.parentNode) {
          notification.remove()
        }
      })
    }

    function showNoRecommendationNotification() {
      const notification = document.createElement("div")
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #f59e0b;
        color: white;
        padding: 16px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        max-width: 300px;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 14px;
        line-height: 1.4;
      `

      notification.innerHTML = `
        <div style="font-weight: bold; margin-bottom: 8px;">
          🤔 No Clear Winner
        </div>
        <div>
          No optimal choice found based on your preferences. You may want to adjust your criteria or review the options manually.
        </div>
      `

      document.body.appendChild(notification)

      setTimeout(() => {
        if (notification.parentNode) {
          notification.remove()
        }
      }, 8000)

      notification.addEventListener("click", () => {
        if (notification.parentNode) {
          notification.remove()
        }
      })
    }
  },
  matches: ["*://*.uhdmovies.rip/*", "*://*.nyaa.si/*"],
})
