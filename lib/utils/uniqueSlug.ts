export async function uniqueSlug(
  base: string,
  exists: (slug: string) => Promise<boolean>,
): Promise<string> {
  if (!(await exists(base))) return base

  for (let suffix = 2; suffix <= 10; suffix++) {
    const candidate = `${base}-${suffix}`
    if (!(await exists(candidate))) return candidate
  }

  throw new Error('slug collision overflow')
}
