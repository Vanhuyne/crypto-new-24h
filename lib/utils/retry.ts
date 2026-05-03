export interface RetryOptions {
  attempts: number
  baseDelayMs: number
  maxDelayMs: number
  shouldRetry?: (error: unknown, attempt: number) => boolean
}

export async function retry<T>(fn: () => Promise<T>, opts: RetryOptions): Promise<T> {
  let lastError: unknown
  for (let attempt = 1; attempt <= opts.attempts; attempt++) {
    try {
      return await fn()
    } catch (err) {
      lastError = err
      if (attempt >= opts.attempts) break
      if (opts.shouldRetry && !opts.shouldRetry(err, attempt)) break
      const expDelay = Math.min(opts.baseDelayMs * 2 ** (attempt - 1), opts.maxDelayMs)
      const jittered = expDelay * (0.5 + Math.random() * 0.5)
      await new Promise((r) => setTimeout(r, jittered))
    }
  }
  throw lastError
}
