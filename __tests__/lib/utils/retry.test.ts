import { retry } from '@/lib/utils/retry'

describe('retry', () => {
  it('returns value on first success', async () => {
    const fn = jest.fn().mockResolvedValue('ok')
    const result = await retry(fn, { attempts: 3, baseDelayMs: 1, maxDelayMs: 4 })
    expect(result).toBe('ok')
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('retries on failure and eventually succeeds', async () => {
    const fn = jest
      .fn()
      .mockRejectedValueOnce(new Error('boom'))
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValue('ok')
    const result = await retry(fn, { attempts: 3, baseDelayMs: 1, maxDelayMs: 4 })
    expect(result).toBe('ok')
    expect(fn).toHaveBeenCalledTimes(3)
  })

  it('throws last error after exhausting attempts', async () => {
    const fn = jest.fn().mockRejectedValue(new Error('nope'))
    await expect(retry(fn, { attempts: 3, baseDelayMs: 1, maxDelayMs: 4 })).rejects.toThrow('nope')
    expect(fn).toHaveBeenCalledTimes(3)
  })

  it('respects shouldRetry predicate', async () => {
    const err = new Error('fatal')
    const fn = jest.fn().mockRejectedValue(err)
    await expect(
      retry(fn, { attempts: 5, baseDelayMs: 1, maxDelayMs: 4, shouldRetry: () => false }),
    ).rejects.toThrow('fatal')
    expect(fn).toHaveBeenCalledTimes(1)
  })
})
