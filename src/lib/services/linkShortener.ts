
import { linkTable } from './link-service';
import type { Link } from '../../types/link';

/**
 * Gera um código curto alfanumérico de 7 caracteres.
 */
function generateShortCode(): string {
  const characters =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

  let code = '';

  for (let i = 0; i < 7; i++) {
    const index = Math.floor(Math.random() * characters.length);
    code += characters[index];
  }

  return code;
}

/**
 * Valida a URL original.
 */
function validateUrl(originalUrl: string): string {
  if (typeof originalUrl !== 'string' || !originalUrl.trim()) {
    throw new Error('Informe uma URL válida.');
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(originalUrl.trim());
  } catch {
    throw new Error('Informe uma URL válida.');
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw new Error('A URL deve utilizar HTTP ou HTTPS.');
  }

  return parsedUrl.toString();
}

/**
 * Encurta uma URL e armazena na HashTable.
 * Retorna o código curto gerado.
 */
export function shorten(originalUrl: string): string {
  const validUrl = validateUrl(originalUrl);

  let shortCode: string;

  do {
    shortCode = generateShortCode();
  } while (linkTable.get(shortCode) !== undefined);

  const link: Link = {
    originalUrl: validUrl,
    shortCode,
    createdAt: new Date(),
    clicks: 0,
  };

  linkTable.insert(shortCode, link);

  return shortCode;
}

/**
 * Recupera a URL original pelo código curto.
 */
export function resolve(shortCode: string): string | null {
  if (typeof shortCode !== 'string' || !shortCode.trim()) {
    return null;
  }

  const link = linkTable.get(shortCode.trim());

  return link ? link.originalUrl : null;
}

/**
 * Remove um link da HashTable.
 */
export function deleteLink(shortCode: string): boolean {
  if (typeof shortCode !== 'string' || !shortCode.trim()) {
    return false;
  }

  return linkTable.remove(shortCode.trim());
}
