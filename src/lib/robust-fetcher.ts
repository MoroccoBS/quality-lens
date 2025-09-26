export interface RetryOptions {
  maxRetries?: number
  baseDelay?: number
  maxDelay?: number
  backoffFactor?: number
  retryCondition?: (error: Error) => boolean
}

export interface FetchWithRetryOptions extends RetryOptions {
  timeout?: number
  signal?: AbortSignal
}

const defaultRetryOptions: Required<RetryOptions> = {
  backoffFactor: 2,
  baseDelay: 1000,
  maxDelay: 10000,
  maxRetries: 3,
  retryCondition: (error: Error) => {
    // Retry on network errors, timeouts, and 5xx status codes
    const statusError = error as { status?: number }
    return (
      error.name === "NetworkError" ||
      error.name === "TimeoutError" ||
      error.message.includes("fetch") ||
      error.message.includes("network") ||
      (statusError.status !== undefined && statusError.status >= 500)
    )
  },
}

/**
 * Simple sleep utility
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * Fetch with exponential backoff retry logic
 */
export async function fetchWithRetry(
  url: string,
  init?: RequestInit,
  options: FetchWithRetryOptions = {},
): Promise<Response> {
  const opts = { ...defaultRetryOptions, ...options }
  const { maxRetries, baseDelay, maxDelay, backoffFactor, retryCondition, timeout } = opts

  let lastError: Error | undefined

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const controller = new AbortController()
      const timeoutId = timeout ? setTimeout(() => controller.abort(), timeout) : null

      const fetchOptions: RequestInit = {
        ...init,
        signal: options.signal || controller.signal,
      }

      const response = await fetch(url, fetchOptions)

      if (timeoutId) clearTimeout(timeoutId)

      // Check if response status indicates a server error
      if (response.status >= 500) {
        const error = new Error(`Server error: ${response.status} ${response.statusText}`)
        ;(error as { status?: number }).status = response.status
        throw error
      }

      // If we get here, the request was successful
      return response
    } catch (error) {
      lastError = error as Error

      // If this is the last attempt, break the loop
      if (attempt === maxRetries) {
        break
      }

      // Check if we should retry based on the error
      if (!retryCondition(lastError)) {
        break
      }

      // Calculate delay with exponential backoff and jitter
      const delay = Math.min(baseDelay * backoffFactor ** attempt, maxDelay)

      // Add jitter (±25% of delay)
      const jitter = delay * 0.25 * (Math.random() * 2 - 1)
      const actualDelay = Math.max(0, delay + jitter)

      await sleep(actualDelay)
    }
  }

  if (!lastError) {
    lastError = new Error("Unknown error occurred")
  }

  throw new Error(`Failed to fetch ${url} after ${maxRetries + 1} attempts. Last error: ${lastError.message}`)
}

/**
 * Fetch JSON with retry logic
 */
export async function fetchJsonWithRetry<T = unknown>(
  url: string,
  init?: RequestInit,
  options: FetchWithRetryOptions = {},
): Promise<T> {
  const response = await fetchWithRetry(url, init, options)

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`)
  }

  try {
    return await response.json()
  } catch (error) {
    throw new Error(`Failed to parse JSON response: ${(error as Error).message}`)
  }
}

/**
 * Fetch text with retry logic
 */
export async function fetchTextWithRetry(
  url: string,
  init?: RequestInit,
  options: FetchWithRetryOptions = {},
): Promise<string> {
  const response = await fetchWithRetry(url, init, options)

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`)
  }

  try {
    return await response.text()
  } catch (error) {
    throw new Error(`Failed to parse text response: ${(error as Error).message}`)
  }
}

/**
 * Batch fetch with retry logic and concurrency control
 */
export async function fetchBatchWithRetry<T>(
  requests: Array<{ url: string; init?: RequestInit; options?: FetchWithRetryOptions }>,
  concurrency = 5,
): Promise<Array<{ url: string; result?: T; error?: Error }>> {
  const results: Array<{ url: string; result?: T; error?: Error }> = []

  // Process requests in batches
  for (let i = 0; i < requests.length; i += concurrency) {
    const batch = requests.slice(i, i + concurrency)

    const batchPromises = batch.map(async ({ url, init, options }) => {
      try {
        const result = await fetchJsonWithRetry<T>(url, init, options)
        return { result, url }
      } catch (error) {
        return { error: error as Error, url }
      }
    })

    const batchResults = await Promise.all(batchPromises)
    results.push(...batchResults)
  }

  return results
}

/**
 * Check if a URL is reachable
 */
export async function isReachable(url: string, timeout = 5000): Promise<boolean> {
  try {
    await fetchWithRetry(
      url,
      { method: "HEAD" },
      {
        maxRetries: 1,
        retryCondition: () => false, // Don't retry for reachability checks
        timeout,
      },
    )
    return true
  } catch {
    return false
  }
}

/**
 * Get response with automatic error handling
 */
export async function safeRequest<T = unknown>(
  url: string,
  init?: RequestInit,
  options: FetchWithRetryOptions = {},
): Promise<{ success: true; data: T } | { success: false; error: string }> {
  try {
    const data = await fetchJsonWithRetry<T>(url, init, options)
    return { data, success: true }
  } catch (error) {
    return { error: (error as Error).message, success: false }
  }
}

// Export aliases for backward compatibility
export const robustFetch = fetchWithRetry
export const robustFetchJson = fetchJsonWithRetry
export const robustFetchText = fetchTextWithRetry
