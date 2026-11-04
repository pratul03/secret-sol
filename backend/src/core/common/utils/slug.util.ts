/**
 * Convert a string to a URL-friendly slug.
 */
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

/**
 * Generate a unique slug by appending a suffix if the slug already exists.
 */
export async function uniqueSlug(
  base: string,
  checkExists: (slug: string) => Promise<boolean>,
): Promise<string> {
  const slug = slugify(base);
  if (!(await checkExists(slug))) {
    return slug;
  }

  let counter = 1;
  while (true) {
    const candidate = `${slug}-${counter}`;
    if (!(await checkExists(candidate))) {
      return candidate;
    }
    counter++;
  }
}
