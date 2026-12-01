import { normalizeName, type ProductTemplate } from './product';

const DEFAULT_LIMIT = 6;

/**
 * Name suggestions for the add form. Products the user already saved win over
 * catalog entries with the same name, so their own shelf life is reused.
 */
export function suggestProducts(
  query: string,
  catalog: readonly ProductTemplate[],
  history: readonly ProductTemplate[],
  limit = DEFAULT_LIMIT,
): ProductTemplate[] {
  const needle = normalizeName(query);
  if (!needle) return [];

  const byName = new Map<string, ProductTemplate>();
  for (const template of [...history, ...catalog]) {
    const key = normalizeName(template.name);
    if (!byName.has(key)) byName.set(key, template);
  }

  const matches = [...byName.entries()].filter(([key]) => key.includes(needle));
  const prefixFirst = (key: string) => (key.startsWith(needle) ? 0 : 1);

  return matches
    .sort(([a], [b]) => prefixFirst(a) - prefixFirst(b) || a.localeCompare(b, 'es'))
    .slice(0, limit)
    .map(([, template]) => template);
}
