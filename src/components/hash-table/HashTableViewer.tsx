'use client';

import { useEffect, useMemo, useState } from 'react';
import type { BucketSnapshot } from '../../types/hash-table';
import type { Link } from '../../types/link';

/** Dados opcionais de cada link, usados para enriquecer os nós exibidos. */
type LinkPreview = Pick<Link, 'shortCode' | 'originalUrl' | 'clicks'>;

interface HashTableViewerProps {
  /** Estado atual dos buckets (HashTable.getStructureReport()). */
  buckets: BucketSnapshot[];
  /** Links armazenados, para mostrar o domínio de cada nó. */
  links?: LinkPreview[];
}

/** Diferença entre dois retratos consecutivos da tabela. */
interface TableChange {
  id: number;
  /** Chave inserida → índice do bucket. */
  added: Map<string, number>;
  /** Chave removida → bucket e posição que ocupava na lista. */
  removed: Map<string, { index: number; position: number }>;
  message: string;
}

/** Tempo, em ms, que o destaque da última operação fica visível. */
const HIGHLIGHT_MS = 3000;

/** Compara dois retratos e descobre quais chaves entraram ou saíram. */
function diffBuckets(
  previous: BucketSnapshot[],
  next: BucketSnapshot[]
): Pick<TableChange, 'added' | 'removed'> {
  const before = new Map<string, { index: number; position: number }>();
  const after = new Map<string, number>();

  previous.forEach((b) =>
    b.keys.forEach((k, position) => before.set(k, { index: b.index, position }))
  );
  next.forEach((b) => b.keys.forEach((k) => after.set(k, b.index)));

  const added = new Map<string, number>();
  const removed: TableChange['removed'] = new Map();

  after.forEach((index, key) => {
    if (!before.has(key)) added.set(key, index);
  });
  before.forEach((location, key) => {
    if (!after.has(key)) removed.set(key, location);
  });

  return { added, removed };
}

/** Gera a frase exibida para explicar a última operação. */
function describeChange(
  change: Pick<TableChange, 'added' | 'removed'>,
  next: BucketSnapshot[]
): string {
  const chainSize = (index: number) => next[index]?.keys.length ?? 0;

  if (change.added.size === 1 && change.removed.size === 0) {
    const [[key, index]] = [...change.added];
    const size = chainSize(index);
    return size > 1
      ? `insert("${key}") → bucket ${index} · COLISÃO: a cadeia agora tem ${size} nós`
      : `insert("${key}") → bucket ${index} · bucket estava vazio`;
  }

  if (change.removed.size === 1 && change.added.size === 0) {
    const [[key, { index, position }]] = [...change.removed];
    const where = position === 0 ? 'cabeça da lista' : `${position + 1}º nó`;
    const size = chainSize(index);
    return size > 0
      ? `remove("${key}") ← bucket ${index} (${where}) · restam ${size} nó(s) na cadeia`
      : `remove("${key}") ← bucket ${index} · bucket ficou vazio`;
  }

  const parts: string[] = [];
  if (change.added.size > 0) parts.push(`${change.added.size} inserção(ões)`);
  if (change.removed.size > 0)
    parts.push(`${change.removed.size} remoção(ões)`);
  return parts.join(' e ');
}

/** Extrai o domínio da URL para exibir dentro do nó. */
function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/** Formata um índice com dois dígitos (ex.: 07). */
function pad(index: number): string {
  return String(index).padStart(2, '0');
}

interface StatCardProps {
  label: string;
  value: string;
  detail: string;
  /** Valor entre 0 e 1 para a barra de progresso. */
  bar?: number;
  tone?: 'blue' | 'amber';
}

function StatCard({ label, value, detail, bar, tone = 'blue' }: StatCardProps) {
  const color = tone === 'amber' ? 'text-amber-300' : 'text-blue-400';
  const barColor = tone === 'amber' ? 'bg-amber-400' : 'bg-blue-500';

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
      <p className="text-xs font-medium tracking-wide text-slate-400">
        {label}
      </p>
      <p className={`mt-1 font-mono text-3xl font-bold ${color}`}>{value}</p>
      <p className="mt-1 text-xs text-slate-500">{detail}</p>
      {bar !== undefined && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-500 ${barColor}`}
            style={{ width: `${Math.min(bar, 1) * 100}%` }}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Mostra o estado interno da HashTable: os 32 buckets, a lista encadeada
 * de cada um (colisões) e as métricas de ocupação. Destaca automaticamente
 * o que mudou a cada insert/remove.
 */
export default function HashTableViewer({
  buckets,
  links = [],
}: HashTableViewerProps) {
  const [onlyOccupied, setOnlyOccupied] = useState(false);

  // Guarda o retrato anterior para descobrir o que mudou entre renderizações.
  const [previous, setPrevious] = useState(buckets);
  const [change, setChange] = useState<TableChange | null>(null);
  const [fadedId, setFadedId] = useState(0);

  if (previous !== buckets) {
    setPrevious(buckets);

    // Na primeira carga (retrato anterior vazio) não há o que destacar.
    if (previous.length > 0) {
      const diff = diffBuckets(previous, buckets);

      if (diff.added.size > 0 || diff.removed.size > 0) {
        setChange({
          ...diff,
          id: (change?.id ?? 0) + 1,
          message: describeChange(diff, buckets),
        });
      }
    }
  }

  // Remove o destaque depois de alguns segundos (a mensagem continua).
  useEffect(() => {
    if (!change) return;
    const timer = window.setTimeout(() => setFadedId(change.id), HIGHLIGHT_MS);
    return () => window.clearTimeout(timer);
  }, [change]);

  const highlighting = change !== null && fadedId !== change.id;

  const linkByCode = useMemo(
    () => new Map(links.map((link) => [link.shortCode, link])),
    [links]
  );

  // Métricas calculadas a partir do mesmo retrato exibido na grade.
  const capacity = buckets.length || 32;
  const chainSizes = buckets.map((b) => b.keys.length);
  const totalElements = chainSizes.reduce((sum, n) => sum + n, 0);
  const occupiedBuckets = chainSizes.filter((n) => n > 0).length;
  const maxChain = Math.max(0, ...chainSizes);
  const longestBuckets = buckets
    .filter((b) => maxChain > 0 && b.keys.length === maxChain)
    .map((b) => b.index);
  const collisionBuckets = chainSizes.filter((n) => n > 1).length;
  const collidedNodes = chainSizes.reduce(
    (sum, n) => sum + Math.max(0, n - 1),
    0
  );
  const loadFactor = totalElements / capacity;

  // Nós removidos agora, agrupados por bucket, para mostrá-los "riscados"
  // na posição em que estavam na lista encadeada.
  const removedByBucket = new Map<
    number,
    Array<{ key: string; position: number }>
  >();
  if (highlighting) {
    change.removed.forEach(({ index, position }, key) => {
      removedByBucket.set(index, [
        ...(removedByBucket.get(index) ?? []),
        { key, position },
      ]);
    });
  }

  const visibleBuckets = onlyOccupied
    ? buckets.filter((b) => b.keys.length > 0 || removedByBucket.has(b.index))
    : buckets;

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Estado interno da HashTable</h2>
          <p className="mt-1 text-sm text-slate-400">
            {capacity} buckets · encadeamento separado ·{' '}
            <code className="rounded bg-slate-800 px-1.5 py-0.5 text-xs text-slate-300">
              índice = djb2(chave) % {capacity}
            </code>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 text-xs text-emerald-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            ao vivo
          </span>

          <button
            type="button"
            onClick={() => setOnlyOccupied((value) => !value)}
            aria-pressed={onlyOccupied}
            className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
          >
            {onlyOccupied ? 'Mostrar todos os buckets' : 'Só buckets ocupados'}
          </button>
        </div>
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Total de elementos"
          value={String(totalElements)}
          detail={`${collidedNodes} nó(s) em cadeias com colisão`}
        />
        <StatCard
          label="Fator de carga (α)"
          value={loadFactor.toFixed(2)}
          detail={`α = n / m = ${totalElements} / ${capacity}`}
          bar={loadFactor}
          tone={loadFactor > 0.75 ? 'amber' : 'blue'}
        />
        <StatCard
          label="Buckets ocupados"
          value={`${occupiedBuckets}/${capacity}`}
          detail={`${capacity - occupiedBuckets} vazios · ${collisionBuckets} com colisão`}
          bar={occupiedBuckets / capacity}
        />
        <StatCard
          label="Maior cadeia"
          value={String(maxChain)}
          detail={
            longestBuckets.length > 0
              ? `bucket ${longestBuckets.join(', ')}`
              : 'tabela vazia'
          }
          tone={maxChain > 1 ? 'amber' : 'blue'}
        />
      </div>

      {/* Última operação */}
      <p
        aria-live="polite"
        className={`mt-4 rounded-lg border px-4 py-2.5 font-mono text-sm transition-colors ${
          !change
            ? 'border-slate-800 bg-slate-950 text-slate-500'
            : highlighting
              ? change.removed.size > 0 && change.added.size === 0
                ? 'border-red-500/50 bg-red-500/10 text-red-200'
                : 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200'
              : 'border-slate-800 bg-slate-950 text-slate-300'
        }`}
      >
        <span className="mr-2 text-slate-500">última operação:</span>
        {change ? change.message : 'aguardando insert/remove…'}
      </p>

      {/* Buckets */}
      {visibleBuckets.length === 0 ? (
        <p className="mt-4 rounded-lg bg-slate-950 p-6 text-center text-sm text-slate-400">
          Nenhum bucket ocupado. Cadastre um link para ver o nó aparecer.
        </p>
      ) : (
        <ol className="mt-4 grid grid-cols-1 gap-2 lg:grid-cols-2">
          {visibleBuckets.map((bucket) => {
            const size = bucket.keys.length;
            const isLongest = size > 1 && size === maxChain;
            const removedKeys = removedByBucket.get(bucket.index) ?? [];

            // Monta a cadeia exibida, reinserindo os nós removidos agora na
            // posição original (ordem crescente reconstrói a lista anterior).
            const chain = bucket.keys.map((key) => ({ key, removed: false }));
            [...removedKeys]
              .sort((a, b) => a.position - b.position)
              .forEach(({ key, position }) =>
                chain.splice(Math.min(position, chain.length), 0, {
                  key,
                  removed: true,
                })
              );
            const touched =
              highlighting &&
              (removedKeys.length > 0 ||
                bucket.keys.some((key) => change.added.has(key)));

            const rowTone =
              size > 1
                ? 'border-amber-500/60 bg-amber-500/5'
                : size === 1
                  ? 'border-blue-500/40 bg-blue-500/5'
                  : 'border-slate-800 bg-slate-950/60';

            const ring = touched
              ? removedKeys.length > 0
                ? 'ring-2 ring-red-400/70'
                : 'ring-2 ring-emerald-400/70'
              : '';

            return (
              <li
                key={bucket.index}
                className={`flex items-center gap-2 rounded-lg border px-2 py-2 transition-all duration-300 ${rowTone} ${ring}`}
              >
                {/* Posição do array */}
                <span
                  className={`w-11 shrink-0 rounded-md border py-1 text-center font-mono text-sm font-semibold ${
                    size > 1
                      ? 'border-amber-500/60 text-amber-300'
                      : size === 1
                        ? 'border-blue-500/50 text-blue-300'
                        : 'border-slate-700 text-slate-500'
                  }`}
                  title={`Bucket ${bucket.index}`}
                >
                  {pad(bucket.index)}
                </span>

                <span className="text-slate-600" aria-hidden>
                  →
                </span>

                {/* Lista encadeada */}
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                  {chain.map(({ key, removed }) => {
                    if (removed) {
                      return (
                        <span
                          key={`removed-${key}`}
                          className="flex items-center gap-1.5"
                        >
                          <span
                            className="rounded-md border border-dashed border-red-400/70 bg-red-500/10 px-2 py-0.5 font-mono text-xs text-red-300 line-through"
                            title="Nó removido"
                          >
                            {key}
                          </span>
                          <span className="text-xs text-red-400/60" aria-hidden>
                            ⤳
                          </span>
                        </span>
                      );
                    }

                    const link = linkByCode.get(key);
                    const isNew = highlighting && change.added.has(key);
                    const nodeTone = isNew
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100 animate-pulse'
                      : bucket.keys.indexOf(key) > 0
                        ? 'border-amber-500/60 bg-amber-500/10 text-amber-100'
                        : 'border-blue-500/50 bg-blue-500/10 text-blue-100';

                    return (
                      <span key={key} className="flex items-center gap-1.5">
                        <span
                          className={`flex flex-col rounded-md border px-2 py-0.5 leading-tight ${nodeTone}`}
                          title={
                            link
                              ? `${key} → ${link.originalUrl} (${link.clicks} acesso(s))`
                              : key
                          }
                        >
                          <span className="font-mono text-xs font-semibold">
                            {key}
                          </span>
                          {link && (
                            <span className="max-w-32 truncate text-[10px] opacity-60">
                              {hostOf(link.originalUrl)}
                            </span>
                          )}
                        </span>
                        <span className="text-xs text-slate-500" aria-hidden>
                          →
                        </span>
                      </span>
                    );
                  })}

                  <span className="font-mono text-xs text-slate-600">null</span>
                </div>

                {size > 1 && (
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      isLongest
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {isLongest ? `maior · ${size} nós` : `${size} nós`}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {/* Legenda */}
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm border border-blue-500/50 bg-blue-500/10" />
          1º nó (cabeça da lista)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm border border-amber-500/60 bg-amber-500/10" />
          nó encadeado por colisão
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm border border-emerald-400 bg-emerald-500/20" />
          inserido agora
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm border border-dashed border-red-400/70" />
          removido agora
        </span>
        <span className="flex items-center gap-1.5">
          <span className="font-mono text-slate-600">null</span>
          fim da lista
        </span>
      </div>
    </section>
  );
}
