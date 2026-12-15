import type { SearchDocument } from '@sitecore-content-sdk/search';

const resultSlots = ['title', 'description', 'images', 'link'] as const;
type ResultSlot = typeof resultSlots[number];

export type SearchConfiguration = {
  indexId: string;
  fields: Partial<Record<ResultSlot, string>> & { title: string };
  showImages: boolean;
  autocompleteEnabled: boolean;
};

export function readSearchConfiguration(value: unknown): SearchConfiguration | undefined {
  if (value == null || (typeof value === 'string' && !value.trim())) return undefined;
  if (typeof value !== 'string') throw new Error('Invalid Search Configuration Manager field');
  const config: unknown = JSON.parse(value);
  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    throw new Error('Invalid Search Configuration Manager field');
  }
  const index = 'searchIndex' in config ? config.searchIndex : undefined;
  if (index == null || (typeof index === 'string' && !index.trim())) return undefined;
  if (typeof index !== 'string') throw new Error('Invalid search source ID');
  const mapping = 'fieldsMapping' in config ? config.fieldsMapping : undefined;
  if (!mapping || typeof mapping !== 'object' || Array.isArray(mapping)) {
    throw new Error('Missing search field mappings');
  }
  const fields: Partial<Record<ResultSlot, string>> = {};
  for (const slot of resultSlots) {
    const field: unknown = Object.hasOwn(mapping, slot) ? (mapping as Record<string, unknown>)[slot] : undefined;
    if (typeof field === 'string' && field.trim()) fields[slot] = field.trim();
  }
  if (!fields.title) throw new Error('Map the Title field');
  return {
    indexId: index.trim(),
    fields: { ...fields, title: fields.title },
    // Search Configuration Manager removes the mapping key when Display is unchecked.
    showImages: Object.hasOwn(mapping, 'images'),
    autocompleteEnabled: 'autocompleteEnabled' in config && config.autocompleteEnabled === true,
  };
}

export function readMappedSearchField(document: SearchDocument, field?: string) {
  if (!field || !Object.hasOwn(document, field)) return undefined;
  const value = document[field];
  if (Array.isArray(value)) return value.find((entry): entry is string => typeof entry === 'string' && !!entry.trim());
  return typeof value === 'string' ? value : undefined;
}
