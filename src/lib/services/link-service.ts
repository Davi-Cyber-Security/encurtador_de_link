import { HashTable } from '../data-structures/HashTable';
import type { Link } from '../../types/link';

const globalForLinkHash = globalThis as typeof globalThis & {
  linkHashTable?: HashTable;
};

export const linkTable = globalForLinkHash.linkHashTable ?? new HashTable();

globalForLinkHash.linkHashTable = linkTable;

export function listLinks(): Link[] {
  return linkTable
    .getStructureReport()
    .flatMap((bucket) =>
      bucket.keys
        .map((key) => linkTable.get(key))
        .filter((link): link is Link => link !== undefined)
    );
}

export class InvalidUrlError extends Error {}

export function createLink(originalUrl: string): Link {
  let parsedUrl: URL;

  try {
    parsedUrl = new URL(originalUrl.trim());
  } catch {
    throw new InvalidUrlError('Informe uma URL válida.');
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw new InvalidUrlError('A URL deve utilizar HTTP ou HTTPS.');
  }

  let shortCode = '';

  do {
    shortCode = Math.random().toString(36).substring(2, 8);
  } while (!shortCode || linkTable.get(shortCode) !== undefined);

  const link: Link = {
    originalUrl: parsedUrl.toString(),
    shortCode,
    createdAt: new Date(),
    clicks: 0,
  };

  linkTable.insert(shortCode, link);

  return link;
}

export function findLink(code: string): Link | undefined {
  return linkTable.get(code);
}

export function deleteLink(code: string): boolean {
  return linkTable.remove(code);
}
