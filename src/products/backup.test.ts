import { parseBackup, serializeBackup } from './backup';
import type { ProductsSnapshot } from './infrastructure/product-storage';

const snapshot: ProductsSnapshot = {
  products: [{ id: 'a1', name: 'Mostaza', category: 'sauces', openedOn: '2026-11-30', shelfLifeDays: 30 }],
  history: [{ name: 'Mostaza', category: 'sauces', shelfLifeDays: 30 }],
};

describe('backup', () => {
  it('round-trips a snapshot', () => {
    const text = serializeBackup(snapshot, new Date('2026-12-01T10:00:00Z'));
    expect(JSON.parse(text)).toMatchObject({ app: 'miga', version: 1, exportedAt: '2026-12-01T10:00:00.000Z' });
    expect(parseBackup(text)).toEqual({ ok: true, snapshot });
  });

  it.each([
    ['not JSON', 'hola'],
    ['another app file', JSON.stringify({ app: 'otra', version: 1, products: [], history: [] })],
    ['an unknown version', JSON.stringify({ app: 'miga', version: 99, products: [], history: [] })],
    [
      'a product with an unknown category',
      JSON.stringify({ app: 'miga', version: 1, products: [{ ...snapshot.products[0], category: 'pizza' }], history: [] }),
    ],
    [
      'a product with an invalid date',
      JSON.stringify({ app: 'miga', version: 1, products: [{ ...snapshot.products[0], openedOn: '30/11/2026' }], history: [] }),
    ],
    [
      'a product with a non-positive shelf life',
      JSON.stringify({ app: 'miga', version: 1, products: [{ ...snapshot.products[0], shelfLifeDays: 0 }], history: [] }),
    ],
  ])('rejects %s', (_, text) => {
    expect(parseBackup(text)).toEqual({ ok: false });
  });
});
