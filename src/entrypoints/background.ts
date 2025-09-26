import { fetchJsonWithRetry } from "@/lib/robust-fetcher"

const API_ENDPOINT = "https://quality-lens.vercel.app/api/analyze"

type result = {
  recommendedId: string
}

export default defineBackground(() => {
  browser.runtime.onMessage.addListener(async (message, sender) => {
    if (message.type === "ANALYZE_MEDIA") {
      try {
        const result: result = await fetchJsonWithRetry(
          API_ENDPOINT,
          {
            body: JSON.stringify({
              payload: message.payload,
              type: message.type,
            }), // Forwarding the structured data
            headers: {
              "Content-Type": "application/json",
              // "Authorization": "Bearer YOUR_API_KEY",
            },
            method: "POST",
          },
          {
            baseDelay: 1000, // Start with 1 second delay
            maxRetries: 3,
            timeout: 10000, // 10 second timeout
          },
        )

        // Send the result back to the content script in the specific tab
        if (sender.tab?.id) {
          browser.tabs.sendMessage(sender.tab.id, {
            payload: result,
            type: "ANALYSIS_COMPLETE",
          })
        }
      } catch (error) {
        console.error("Failed to analyze media:", error)
        // Send error message back to the content script
        if (sender.tab?.id) {
          browser.tabs.sendMessage(sender.tab.id, {
            payload: {
              error: error instanceof Error ? error.message : "Unknown error occurred during analysis",
            },
            type: "ANALYSIS_COMPLETE",
          })
        }
      }
    }
  })
})
