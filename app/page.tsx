'use client';

import { useCallback, useEffect, useState } from 'react';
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

export default function Home() {
  const [url, setUrl] = useState('');
  const [links, setLinks] = useState<Link[]>([]);
  const [buckets, setBuckets] = useState<Bucket[]>([]);
  const [occupancy, setOccupancy] = useState<number[]>([]);
  const [totalLinks, setTotalLinks] = useState(0);

  const [searchCode, setSearchCode] = useState('');
  const [searchResult, setSearchResult] = useState<Link | null>(null);
  const [searchMessage, setSearchMessage] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Consulta os dados armazenados na HashTable do servidor.
  const loadData = useCallback(async () => {
    try {
      const response = await fetch('/api/links');

      if (!response.ok) {
        throw new Error('Não foi possível consultar os links.');
      }

      const data: ApiResponse = await response.json();

      const formattedLinks: Link[] = data.links.map((link) => ({
        ...link,
        createdAt: new Date(link.createdAt),
      }));

      setLinks(formattedLinks);
      setBuckets(data.buckets);
      setOccupancy(data.occupancy);
      setTotalLinks(data.size);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Erro ao carregar os dados.'
      );
    }
  }, []);


  useEffect(() => {
    let cancelled = false;

    fetch('/api/links')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Não foi possível consultar os links.');
        }

        return response.json() as Promise<ApiResponse>;
      })
      .then((data) => {
        if (cancelled) return;

        const formattedLinks: Link[] = data.links.map((link) => ({
          ...link,
          createdAt: new Date(link.createdAt),
        }));

        setLinks(formattedLinks);
        setBuckets(data.buckets);
        setOccupancy(data.occupancy);
        setTotalLinks(data.size);
      })
      .catch((error: unknown) => {
        if (cancelled) return;

        setMessage(
          error instanceof Error ? error.message : 'Erro ao carregar os dados.'
        );
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Cadastra um link utilizando a API.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/links', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Não foi possível cadastrar o link.');
      }

      setUrl('');
      setSearchCode('');
      setSearchResult(null);
      setSearchMessage('');

      setMessage(`Link cadastrado com sucesso! Código: ${data.link.shortCode}`);

      await loadData();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Erro ao cadastrar o link.'
      );
    } finally {
      setLoading(false);
    }
  }

  // Pesquisa um link pelo código curto.
  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const code = searchCode.trim();

    const result = links.find((link) => link.shortCode === code);

    if (result) {
      setSearchResult(result);
      setSearchMessage('Link encontrado com sucesso!');
    } else {
      setSearchResult(null);
      setSearchMessage('Nenhum link foi encontrado para esse código.');
    }
  }

  // Remove um link pela API.
  async function handleRemove(code: string) {
    try {
      const response = await fetch(
        `/api/links?code=${encodeURIComponent(code)}`,
        {
          method: 'DELETE',
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Não foi possível remover o link.');
      }

      if (searchResult?.shortCode === code) {
        setSearchResult(null);
        setSearchMessage('O link pesquisado foi removido.');
      }

      setMessage(`O link ${code} foi removido com sucesso!`);

      await loadData();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Erro ao remover o link.'
      );
    }
  }

  // Copia o endereço completo do link encurtado.
  async function handleCopy(code: string) {
    try {
      const shortUrl = `${window.location.origin}/${code}`;

      await navigator.clipboard.writeText(shortUrl);

      setMessage(`Endereço ${shortUrl} copiado!`);
    } catch {
      setMessage('Não foi possível copiar automaticamente o endereço.');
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

        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-2 text-xl font-semibold">Encurte seu link</h2>

          <p className="mb-5 text-sm text-slate-400">
            Informe o endereço original para gerar um código curto.
          </p>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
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

          {message && (
            <p className="mt-4 break-all text-sm text-blue-300">{message}</p>
          )}
        </section>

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

        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-xl font-semibold">Consultar link</h2>

          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <input
              value={searchCode}
              onChange={(event) => setSearchCode(event.target.value)}
              placeholder="Digite o código curto"
              className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-blue-500"
              required
            />

            <button
              type="submit"
              className="rounded-lg bg-slate-700 px-6 py-3 font-semibold hover:bg-slate-600"
            >
              Pesquisar
            </button>
          </form>

          {searchMessage && (
            <div className="mt-4 rounded-lg bg-slate-950 p-4">
              <p className="text-sm text-blue-300">{searchMessage}</p>

              {searchResult && (
                <div className="mt-2 break-all text-sm">
                  <strong>Código:</strong> {searchResult.shortCode}
                  <p className="mt-2">
                    <strong>URL original:</strong> {searchResult.originalUrl}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>

        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Links cadastrados</h2>
              <p className="mt-1 text-sm text-slate-400">
                Registros armazenados na HashTable.
              </p>
            </div>

            <span className="rounded-full bg-blue-500/10 px-3 py-1 text-sm text-blue-300">
              {links.length} registros
            </span>
          </div>

          {links.length === 0 ? (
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
                      className="rounded-lg bg-slate-700 px-3 py-2 text-sm hover:bg-slate-600"
                    >
                      Copiar link
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemove(link.shortCode)}
                      className="rounded-lg bg-red-600/20 px-3 py-2 text-sm text-red-300 hover:bg-red-600/30"
                    >
                      Remover
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">
                Visualização da HashTable
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                32 buckets com tratamento de colisões por encadeamento separado.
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

        <footer className="text-center text-sm text-slate-500">
          <p>LinkHash • Projeto de Estrutura de Dados I</p>
          <p className="mt-1">Implementação manual de HashTable com djb2.</p>
        </footer>
      </div>
    </main>
  );
}
