import type { LocalDate } from './expiry';

/** Grouped by affinity, with 'other' always last. */
export const CATEGORY_IDS = [
  'sauces',
  'jars',
  'dairy',
  'cheese',
  'coldCuts',
  'meat',
  'fish',
  'drinks',
  'other',
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export type OpenedProduct = {
  id: string;
  name: string;
  category: CategoryId;
  openedOn: LocalDate;
  shelfLifeDays: number;
};

export type NewOpenedProduct = Omit<OpenedProduct, 'id'>;

/** Reusable template used to prefill the form. */
export type ProductTemplate = {
  name: string;
  category: CategoryId;
  shelfLifeDays: number;
};

export function normalizeName(name: string): string {
  return name
    .trim()
    .toLocaleLowerCase('es')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}
