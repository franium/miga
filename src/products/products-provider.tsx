import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import {
  normalizeName,
  type NewOpenedProduct,
  type OpenedProduct,
  type ProductTemplate,
} from './domain/product';
import { loadSnapshot, saveSnapshot, type ProductsSnapshot } from './infrastructure/product-storage';

type ProductsContextValue = ProductsSnapshot & {
  ready: boolean;
  addProduct: (product: NewOpenedProduct) => void;
  removeProduct: (id: string) => void;
  replaceAll: (snapshot: ProductsSnapshot) => void;
};

const ProductsContext = createContext<ProductsContextValue | null>(null);

function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function rememberTemplate(history: ProductTemplate[], product: NewOpenedProduct): ProductTemplate[] {
  const key = normalizeName(product.name);
  const template = { name: product.name, category: product.category, shelfLifeDays: product.shelfLifeDays };
  return [template, ...history.filter((item) => normalizeName(item.name) !== key)];
}

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<ProductsSnapshot>({ products: [], history: [] });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadSnapshot()
      .then(setSnapshot)
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) void saveSnapshot(snapshot);
  }, [ready, snapshot]);

  const update = useCallback((change: (current: ProductsSnapshot) => ProductsSnapshot) => {
    setSnapshot(change);
  }, []);

  const addProduct = useCallback(
    (product: NewOpenedProduct) =>
      update((current) => ({
        products: [...current.products, { ...product, id: createId() }],
        history: rememberTemplate(current.history, product),
      })),
    [update],
  );

  const removeProduct = useCallback(
    (id: string) =>
      update((current) => ({
        ...current,
        products: current.products.filter((product: OpenedProduct) => product.id !== id),
      })),
    [update],
  );

  const replaceAll = useCallback((next: ProductsSnapshot) => update(() => next), [update]);

  const value = useMemo(
    () => ({ ...snapshot, ready, addProduct, removeProduct, replaceAll }),
    [snapshot, ready, addProduct, removeProduct, replaceAll],
  );

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>;
}

export function useProducts(): ProductsContextValue {
  const value = useContext(ProductsContext);
  if (!value) throw new Error('useProducts must be used inside ProductsProvider');
  return value;
}
