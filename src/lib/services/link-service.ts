import { HashTable } from '../data-structures/HashTable';
import type { Link } from '../../types/link';

// Mantém uma única instância da tabela no servidor.
const globalForLinkHash = globalThis as typeof globalThis & {
  linkHashTable?: HashTable;
};

export const linkTable = globalForLinkHash.linkHashTable ?? new HashTable();

globalForLinkHash.linkHashTable = linkTable;

/** Retorna todos os links armazenados. */
export function listLinks(): Link[] {
  return linkTable
    .getStructureReport()
    .flatMap((bucket) =>
      bucket.keys
        .map((key) => linkTable.get(key))
        .filter((link): link is Link => link !== undefined)
    );
}

/** Cadastra um link e gera um código curto exclusivo. */
export function createLink(originalUrl: string): Link {
  let parsedUrl: URL;

  try {
    parsedUrl = new URL(originalUrl.trim());
  } catch {
    throw new Error('Informe uma URL válida.');
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw new Error('A URL deve utilizar HTTP ou HTTPS.');
  }

  let shortCode = '';

  do {
    shortCode = Math.random().toString(36).substring(2, 8);
  } while (linkTable.get(shortCode) !== undefined);

  const link: Link = {
    originalUrl: parsedUrl.toString(),
    shortCode,
    createdAt: new Date(),
    clicks: 0,
  };

  linkTable.insert(shortCode, link);

  return link;
}

/** Busca um link pelo código curto. */
export function findLink(code: string): Link | undefined {
  return linkTable.get(code);
}

/** Remove um link pelo código curto. */
export function deleteLink(code: string): boolean {
  return linkTable.remove(code);
}
