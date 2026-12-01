import type { ProductTemplate } from './product';
import { suggestProducts } from './suggestions';

const catalog: ProductTemplate[] = [
  { name: 'Mostaza', category: 'sauces', shelfLifeDays: 30 },
  { name: 'Salsa de mostaza y miel', category: 'sauces', shelfLifeDays: 30 },
  { name: 'Salmón', category: 'fish', shelfLifeDays: 2 },
];

describe('suggestProducts', () => {
  it('returns nothing for an empty query', () => {
    expect(suggestProducts('  ', catalog, [])).toEqual([]);
  });

  it('matches anywhere in the name ignoring case and accents, prefix matches first', () => {
    const names = suggestProducts('MOSTAZA', catalog, []).map((p) => p.name);
    expect(names).toEqual(['Mostaza', 'Salsa de mostaza y miel']);
    expect(suggestProducts('salmon', catalog, []).map((p) => p.name)).toEqual(['Salmón']);
  });

  it('prefers what the user already saved over the catalog entry with the same name', () => {
    const history: ProductTemplate[] = [{ name: 'mostaza', category: 'sauces', shelfLifeDays: 45 }];
    expect(suggestProducts('mostaza', catalog, history)[0]).toEqual(history[0]);
    expect(suggestProducts('mostaza', catalog, history)).toHaveLength(2);
  });

  it('limits the number of suggestions', () => {
    expect(suggestProducts('s', catalog, [], 1)).toHaveLength(1);
  });
});
