'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { Link } from '../src/types/link';

interface Bucket {
  index: number;
  keys: string[];
}

interface ApiLink {
  originalUrl: string;
  shortCode: string;
  createdAt: string;
  clicks: number;
}

interface ApiResponse {
  links: ApiLink[];
  buckets: Bucket[];
  occupancy: number[];
  size: number;
}

interface Feedback {
  type: 'success' | 'error';
  text: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isApiLink(value: unknown): value is ApiLink {
  return (
    isRecord(value) &&
    typeof value.originalUrl === 'string' &&
    typeof value.shortCode === 'string' &&
    typeof value.createdAt === 'string' &&
    !Number.isNaN(Date.parse(value.createdAt)) &&
    typeof value.clicks === 'number' &&
    Number.isFinite(value.clicks)
  );
}

function isApiResponse(value: unknown): value is ApiResponse {
  return (
    isRecord(value) &&
    Array.isArray(value.links) &&
    value.links.every(isApiLink) &&
    Array.isArray(value.buckets) &&
    value.buckets.every(
      (bucket: unknown) =>
        isRecord(bucket) &&
        typeof bucket.index === 'number' &&
        Array.isArray(bucket.keys) &&
        bucket.keys.every((key: unknown) => typeof key === 'string')
    ) &&
    Array.isArray(value.occupancy) &&
    value.occupancy.every(
      (count: unknown) => typeof count === 'number' && Number.isFinite(count)
    ) &&
    typeof value.size === 'number' &&
    Number.isFinite(value.size)
  );
}

async function requestJson(
  url: string,
  options: RequestInit,
  fallback: string
): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error(
      'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.'
    );
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new Error(fallback);
  }

  if (!response.ok) {
    throw new Error(
      isRecord(data) && typeof data.error === 'string' && data.error.trim()
        ? data.error
        : fallback
    );
  }

  return data;
}

function FeedbackMessage({ feedback }: { feedback: Feedback | null }) {
  if (!feedback) return null;

  return (
    <p
      role={feedback.type === 'error' ? 'alert' : 'status'}
      className={`mt-4 break-words rounded-lg p-3 text-sm ${
        feedback.type === 'error'
          ? 'bg-red-500/10 text-red-300'
          : 'bg-emerald-500/10 text-emerald-300'
      }`}
    >
      {feedback.text}
    </p>
  );
}

export default function Home() {
  const [url, setUrl] = useState('');
  const [links, setLinks] = useState<Link[]>([]);
  const [buckets, setBuckets] = useState<Bucket[]>([]);
  const [occupancy, setOccupancy] = useState<number[]>([]);
  const [totalLinks, setTotalLinks] = useState(0);

  const [searchCode, setSearchCode] = useState('');
  const [searchResult, setSearchResult] = useState<Link | null>(null);
  const [removeCode, setRemoveCode] = useState('');
  const [createFeedback, setCreateFeedback] = useState<Feedback | null>(null);
  const [searchFeedback, setSearchFeedback] = useState<Feedback | null>(null);
  const [removeFeedback, setRemoveFeedback] = useState<Feedback | null>(null);
  const [listFeedback, setListFeedback] = useState<Feedback | null>(null);
  const [loadError, setLoadError] = useState<Feedback | null>(null);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [removingCode, setRemovingCode] = useState<string | null>(null);
  const [copyingCode, setCopyingCode] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const loadRequest = useRef(0);

  const loadData = useCallback(() => {
    const requestId = ++loadRequest.current;
    return requestJson(
      '/api/links',
      { cache: 'no-store' },
      'Não foi possível carregar os dados. Tente novamente.'
    )
      .then((data) => {
        if (!isApiResponse(data)) {
          throw new Error(
            'Não foi possível carregar os dados. Tente novamente.'
          );
        }
        if (requestId !== loadRequest.current) return;

        const formattedLinks: Link[] = data.links.map((link) => ({
          ...link,
          createdAt: new Date(link.createdAt),
        }));

        setLinks(formattedLinks);
        setBuckets(data.buckets);
        setOccupancy(data.occupancy);
        setTotalLinks(data.size);
        setLoadError(null);
        setHasLoaded(true);
        return true;
      })
      .catch((error: unknown) => {
        if (requestId !== loadRequest.current) return;
        setLoadError({
          type: 'error',
          text:
            error instanceof Error
              ? error.message
              : 'Erro ao carregar os dados.',
        });
        return false;
      })
      .finally(() => {
        if (requestId === loadRequest.current) setLoadingData(false);
      });
  }, []);

  useEffect(() => {
    const requestRef = loadRequest;
    void loadData();
    return () => {
      requestRef.current++;
    };
  }, [loadData]);

  function refreshData() {
    setLoadingData(true);
    return loadData();
  }

  async function handleRefresh() {
    setListFeedback(null);
    const refreshed = await refreshData();
    if (refreshed === undefined) return;
    if (refreshed) {
      setListFeedback({
        type: 'success',
        text: 'Listagem atualizada com sucesso.',
      });
    } else {
      setListFeedback({
        type: 'error',
        text: 'Não foi possível atualizar a listagem.',
      });
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setCreateFeedback(null);

    if (!url.trim()) {
      setCreateFeedback({ type: 'error', text: 'Informe uma URL.' });
      return;
    }

    setLoading(true);

    try {
      const data = await requestJson(
        '/api/links',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url }),
        },
        'Não foi possível confirmar o cadastro. Atualize a listagem antes de tentar novamente.'
      );

      if (!isRecord(data) || !isApiLink(data.link)) {
        throw new Error(
          'Não foi possível confirmar o cadastro. Atualize a listagem antes de tentar novamente.'
        );
      }

      setUrl('');
      setCreateFeedback({
        type: 'success',
        text: `Link cadastrado com sucesso! Código: ${data.link.shortCode}`,
      });

      await refreshData();
    } catch (error) {
      setCreateFeedback({
        type: 'error',
        text:
          error instanceof Error ? error.message : 'Erro ao cadastrar o link.',
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const code = searchCode.trim();

    setSearchResult(null);
    setSearchFeedback(null);

    if (!code) {
      setSearchFeedback({ type: 'error', text: 'Informe o código do link.' });
      return;
    }

    setSearching(true);
    try {
      const data = await requestJson(
        `/api/links?code=${encodeURIComponent(code)}`,
        { cache: 'no-store' },
        'Não foi possível consultar o link. Tente novamente.'
      );
      if (!isRecord(data) || !isApiLink(data.link)) {
        throw new Error('Não foi possível consultar o link. Tente novamente.');
      }

      const link: ApiLink = data.link;
      setSearchResult({ ...link, createdAt: new Date(link.createdAt) });
      setSearchFeedback({
        type: 'success',
        text: 'Link encontrado com sucesso!',
      });
    } catch (error) {
      setSearchFeedback({
        type: 'error',
        text:
          error instanceof Error ? error.message : 'Erro ao consultar o link.',
      });
    } finally {
      setSearching(false);
    }
  }

  async function handleRemove(code: string, source: 'form' | 'list') {
    const setFeedback = source === 'form' ? setRemoveFeedback : setListFeedback;
    setFeedback(null);
    code = code.trim();

    if (!code) {
      setFeedback({ type: 'error', text: 'Informe o código do link.' });
      return;
    }

    setRemovingCode(code);
    try {
      await requestJson(
        `/api/links?code=${encodeURIComponent(code)}`,
        { method: 'DELETE' },
        'Não foi possível confirmar a remoção. Atualize a listagem antes de tentar novamente.'
      );

      if (searchResult?.shortCode === code) {
        setSearchResult(null);
        setSearchFeedback({
          type: 'error',
          text: 'O link pesquisado foi removido.',
        });
      }

      if (source === 'form') setRemoveCode('');
      setFeedback({
        type: 'success',
        text: `O link ${code} foi removido com sucesso!`,
      });

      await refreshData();
    } catch (error) {
      setFeedback({
        type: 'error',
        text:
          error instanceof Error ? error.message : 'Erro ao remover o link.',
      });
    } finally {
      setRemovingCode(null);
    }
  }

  function handleRemoveSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void handleRemove(removeCode, 'form');
  }

  async function handleCopy(code: string) {
    setListFeedback(null);
    setCopyingCode(code);
    try {
      const shortUrl = `${window.location.origin}/${code}`;

      await navigator.clipboard.writeText(shortUrl);

      setListFeedback({
        type: 'success',
        text: `Endereço ${shortUrl} copiado!`,
      });
    } catch {
      setListFeedback({
        type: 'error',
        text: 'Não foi possível copiar automaticamente o endereço.',
      });
    } finally {
      setCopyingCode(null);
    }
  }

  const occupiedBuckets = occupancy.filter((value) => value > 0).length;

  const collisions = buckets.filter((bucket) => bucket.keys.length > 1).length;

  const occupancyRate = ((totalLinks / 32) * 100).toFixed(1);

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 text-center">
          <div className="mb-3 inline-block rounded-full bg-blue-500/10 px-4 py-2 text-sm text-blue-300">
            Projeto acadêmico • Estrutura de Dados I
          </div>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Link<span className="text-blue-400">Hash</span>
          </h1>

          <p className="mt-3 text-slate-400">
            Encurtador de links utilizando uma Tabela Hash implementada
            manualmente.
          </p>
        </header>

        <FeedbackMessage feedback={loadError} />
        {loadError && hasLoaded && (
          <p className="mt-2 text-sm text-amber-300">
            Os dados exibidos podem estar desatualizados.
          </p>
        )}
        {loadError && (
          <button
            type="button"
            onClick={() => void refreshData()}
            disabled={loadingData}
            className="mb-4 mt-2 rounded-lg bg-slate-700 px-4 py-2 text-sm hover:bg-slate-600 disabled:opacity-50"
          >
            {loadingData ? 'Atualizando...' : 'Tentar carregar novamente'}
          </button>
        )}

        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-2 text-xl font-semibold">Encurte seu link</h2>

          <p className="mb-5 text-sm text-slate-400">
            Informe o endereço original para gerar um código curto.
          </p>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 sm:flex-row"
            noValidate
          >
            <input
              type="url"
              aria-label="URL original"
              value={url}
              onChange={(event) => {
                setUrl(event.target.value);
                setCreateFeedback(null);
              }}
              disabled={loading}
              placeholder="https://www.exemplo.com.br"
              className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-blue-500"
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Cadastrando...' : 'Encurtar link'}
            </button>
          </form>

          <FeedbackMessage feedback={createFeedback} />
        </section>

        {hasLoaded && (
          <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Total de links', value: totalLinks },
              { label: 'Capacidade', value: 32 },
              { label: 'Buckets ocupados', value: occupiedBuckets },
              { label: 'Taxa de ocupação', value: `${occupancyRate}%` },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <p className="text-sm text-slate-400">{item.label}</p>
                <p className="mt-2 text-3xl font-bold text-blue-400">
                  {item.value}
                </p>
              </div>
            ))}
          </section>
        )}

        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-xl font-semibold">Consultar link</h2>

          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-3 sm:flex-row"
            noValidate
          >
            <input
              aria-label="Código para consultar"
              value={searchCode}
              onChange={(event) => {
                setSearchCode(event.target.value);
                setSearchFeedback(null);
                setSearchResult(null);
              }}
              disabled={searching}
              placeholder="Digite o código curto"
              className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-blue-500"
              required
            />

            <button
              type="submit"
              disabled={searching || removingCode !== null}
              className="rounded-lg bg-slate-700 px-6 py-3 font-semibold hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {searching ? 'Pesquisando...' : 'Pesquisar'}
            </button>
          </form>

          <FeedbackMessage feedback={searchFeedback} />
          {searchResult && (
            <div className="mt-4 rounded-lg bg-slate-950 p-4">
              <div className="break-all text-sm">
                <strong>Código:</strong> {searchResult.shortCode}
                <p className="mt-2">
                  <strong>URL original:</strong> {searchResult.originalUrl}
                </p>
              </div>
            </div>
          )}
        </section>

        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-2 text-xl font-semibold">Remover link</h2>
          <p className="mb-5 text-sm text-slate-400">
            Informe o código curto do link que deseja remover.
          </p>
          <form
            onSubmit={handleRemoveSubmit}
            className="flex flex-col gap-3 sm:flex-row"
            noValidate
          >
            <input
              aria-label="Código para remover"
              value={removeCode}
              onChange={(event) => {
                setRemoveCode(event.target.value);
                setRemoveFeedback(null);
              }}
              disabled={removingCode !== null}
              placeholder="Digite o código curto"
              className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-blue-500"
              required
            />
            <button
              type="submit"
              disabled={removingCode !== null || searching}
              className="rounded-lg bg-red-600 px-6 py-3 font-semibold hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {removingCode !== null ? 'Removendo...' : 'Remover link'}
            </button>
          </form>
          <FeedbackMessage feedback={removeFeedback} />
        </section>

        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Links cadastrados</h2>
              <p className="mt-1 text-sm text-slate-400">
                Registros armazenados na HashTable.
              </p>
            </div>

            <FeedbackMessage feedback={listFeedback} />

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => void handleRefresh()}
                disabled={loadingData}
                className="rounded-lg bg-slate-700 px-3 py-2 text-sm hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loadingData ? 'Atualizando...' : 'Atualizar listagem'}
              </button>
              {hasLoaded && (
                <span className="rounded-full bg-blue-500/10 px-3 py-1 text-sm text-blue-300">
                  {links.length} registros
                </span>
              )}
            </div>
          </div>

          {!hasLoaded ? (
            <p className="rounded-lg bg-slate-950 p-6 text-center text-slate-400">
              {loadingData
                ? 'Carregando links...'
                : 'Não foi possível carregar os links.'}
            </p>
          ) : links.length === 0 ? (
            <p className="rounded-lg bg-slate-950 p-6 text-center text-slate-400">
              Nenhum link cadastrado até o momento.
            </p>
          ) : (
            <div className="space-y-3">
              {links.map((link) => (
                <div
                  key={link.shortCode}
                  className="flex flex-col justify-between gap-4 rounded-lg border border-slate-800 bg-slate-950 p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-blue-300">
                      {link.shortCode}
                    </p>

                    <p className="mt-1 break-all text-sm text-slate-400">
                      {link.originalUrl}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Criado em: {link.createdAt.toLocaleString('pt-BR')}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Acessos: {link.clicks}
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(link.shortCode)}
                      disabled={copyingCode !== null}
                      className="rounded-lg bg-slate-700 px-3 py-2 text-sm hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {copyingCode === link.shortCode
                        ? 'Copiando...'
                        : 'Copiar link'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemove(link.shortCode, 'list')}
                      disabled={removingCode !== null || searching}
                      className="rounded-lg bg-red-600/20 px-3 py-2 text-sm text-red-300 hover:bg-red-600/30 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {removingCode === link.shortCode
                        ? 'Removendo...'
                        : 'Remover'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {hasLoaded && (
          <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">
                  Visualização da HashTable
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  32 buckets com tratamento de colisões por encadeamento
                  separado.
                </p>
              </div>

              <span className="rounded-full bg-amber-500/10 px-3 py-1 text-sm text-amber-300">
                {collisions} buckets com colisões
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
              {buckets.map((bucket) => (
                <div
                  key={bucket.index}
                  className={`min-h-28 rounded-lg border p-3 ${
                    bucket.keys.length > 1
                      ? 'border-amber-500/60 bg-amber-500/10'
                      : bucket.keys.length === 1
                        ? 'border-blue-500/50 bg-blue-500/10'
                        : 'border-slate-800 bg-slate-950'
                  }`}
                >
                  <p className="mb-2 text-xs font-semibold text-slate-400">
                    Bucket {bucket.index}
                  </p>

                  {bucket.keys.length === 0 ? (
                    <p className="text-xs text-slate-600">Vazio</p>
                  ) : (
                    <div className="space-y-2">
                      {bucket.keys.map((key, index) => (
                        <div key={key}>
                          <p className="break-all rounded bg-slate-800 px-2 py-1 text-xs text-white">
                            {key}
                          </p>

                          {index < bucket.keys.length - 1 && (
                            <p className="py-1 text-center text-xs text-amber-300">
                              ↓ próximo nó
                            </p>
                          )}
                        </div>
                      ))}

                      <p className="text-center text-xs text-slate-500">null</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-400">
              <span>Azul: bucket ocupado</span>
              <span>Amarelo: colisão</span>
              <span>Cinza: bucket vazio</span>
            </div>
          </section>
        )}

        <footer className="text-center text-sm text-slate-500">
          <p>LinkHash • Projeto de Estrutura de Dados I</p>
          <p className="mt-1">Implementação manual de HashTable com djb2.</p>
        </footer>
      </div>
    </main>
  );
}
