import { slugify } from '@/lib/utils/slugify'

describe('slugify', () => {
  it('converts Vietnamese to ASCII', () => {
    expect(slugify('Bitcoin tăng mạnh')).toBe('bitcoin-tang-manh')
  })
  it('replaces spaces with hyphens', () => {
    expect(slugify('hello world')).toBe('hello-world')
  })
  it('removes special characters', () => {
    expect(slugify('Bitcoin: $100,000!')).toBe('bitcoin-100000')
  })
  it('collapses multiple hyphens', () => {
    expect(slugify('a  b   c')).toBe('a-b-c')
  })
  it('limits to 100 characters', () => {
    expect(slugify('a'.repeat(200)).length).toBeLessThanOrEqual(100)
  })
})
