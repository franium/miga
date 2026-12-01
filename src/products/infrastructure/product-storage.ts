import Storage from 'expo-sqlite/kv-store';

import type { OpenedProduct, ProductTemplate } from '../domain/product';

const STORAGE_KEY = 'miga.snapshot';

export type ProductsSnapshot = {
  products: OpenedProduct[];
  /** Every product the user has saved, used to learn names and shelf lives. */
  history: ProductTemplate[];
};

const EMPTY_SNAPSHOT: ProductsSnapshot = { products: [], history: [] };

export async function loadSnapshot(): Promise<ProductsSnapshot> {
  const raw = await Storage.getItemAsync(STORAGE_KEY);
  if (!raw) return EMPTY_SNAPSHOT;

  const parsed = JSON.parse(raw) as Partial<ProductsSnapshot>;
  return { products: parsed.products ?? [], history: parsed.history ?? [] };
}

export async function saveSnapshot(snapshot: ProductsSnapshot): Promise<void> {
  await Storage.setItemAsync(STORAGE_KEY, JSON.stringify(snapshot, null, 2));
}
