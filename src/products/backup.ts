import { CATEGORY_IDS, type CategoryId, type OpenedProduct, type ProductTemplate } from './domain/product';
import type { ProductsSnapshot } from './infrastructure/product-storage';

const BACKUP_APP = 'miga';
const BACKUP_VERSION = 1;

export type BackupParseResult = { ok: true; snapshot: ProductsSnapshot } | { ok: false };

export function serializeBackup(snapshot: ProductsSnapshot, now: Date): string {
  return JSON.stringify(
    { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: now.toISOString(), ...snapshot },
    null,
    2,
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCategory(value: unknown): value is CategoryId {
  return CATEGORY_IDS.includes(value as CategoryId);
}

function isShelfLife(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) > 0;
}

function isTemplate(value: unknown): value is ProductTemplate {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    isCategory(value.category) &&
    isShelfLife(value.shelfLifeDays)
  );
}

function isProduct(value: unknown): value is OpenedProduct {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.openedOn === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.openedOn) &&
    isTemplate(value)
  );
}

/** Validates the whole file before anything replaces the user's data. */
export function parseBackup(text: string): BackupParseResult {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false };
  }

  if (!isRecord(data) || data.app !== BACKUP_APP || data.version !== BACKUP_VERSION) return { ok: false };
  const { products, history } = data;
  if (!Array.isArray(products) || !products.every(isProduct)) return { ok: false };
  if (!Array.isArray(history) || !history.every(isTemplate)) return { ok: false };

  return {
    ok: true,
    snapshot: {
      products: products.map(({ id, name, category, openedOn, shelfLifeDays }) => ({
        id,
        name,
        category,
        openedOn,
        shelfLifeDays,
      })),
      history: history.map(({ name, category, shelfLifeDays }) => ({ name, category, shelfLifeDays })),
    },
  };
}
