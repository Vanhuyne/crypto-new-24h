import { uniqueSlug } from '@/lib/utils/uniqueSlug'

describe('uniqueSlug', () => {
  it('returns base when it is not taken', async () => {
    const exists = jest.fn(async () => false)

    await expect(uniqueSlug('bitcoin-tang-manh', exists)).resolves.toBe('bitcoin-tang-manh')
    expect(exists).toHaveBeenCalledWith('bitcoin-tang-manh')
  })

  it('returns base-2 when base collides', async () => {
    const taken = new Set(['bitcoin-tang-manh'])
    const exists = jest.fn(async (slug: string) => taken.has(slug))

    await expect(uniqueSlug('bitcoin-tang-manh', exists)).resolves.toBe('bitcoin-tang-manh-2')
  })

  it('returns base-3 when base and base-2 collide', async () => {
    const taken = new Set(['bitcoin-tang-manh', 'bitcoin-tang-manh-2'])
    const exists = jest.fn(async (slug: string) => taken.has(slug))

    await expect(uniqueSlug('bitcoin-tang-manh', exists)).resolves.toBe('bitcoin-tang-manh-3')
  })

  it('throws after base through base-10 all collide', async () => {
    const taken = new Set([
      'bitcoin-tang-manh',
      'bitcoin-tang-manh-2',
      'bitcoin-tang-manh-3',
      'bitcoin-tang-manh-4',
      'bitcoin-tang-manh-5',
      'bitcoin-tang-manh-6',
      'bitcoin-tang-manh-7',
      'bitcoin-tang-manh-8',
      'bitcoin-tang-manh-9',
      'bitcoin-tang-manh-10',
    ])
    const exists = jest.fn(async (slug: string) => taken.has(slug))

    await expect(uniqueSlug('bitcoin-tang-manh', exists)).rejects.toThrow('slug collision overflow')
  })
})
