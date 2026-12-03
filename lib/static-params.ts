/**
 * With `output: 'export'`, every dynamic route must produce at least one page. When a collection is
 * empty in production (for example, no state page is approved yet), the route emits one placeholder
 * that renders the 404 page; scripts/write-headers.ts deletes it from out/ after the build.
 */
export const PLACEHOLDER = '__none__';

export function orPlaceholder<K extends string>(
  list: Record<K, string>[],
  key: K,
): Record<K, string>[] {
  return list.length > 0 ? list : [{ [key]: PLACEHOLDER } as Record<K, string>];
}
