'use client';

import { useEffect } from 'react';

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error('Erro ao apresentar a página:', error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-white">
      <div role="alert" className="max-w-md rounded-2xl bg-slate-900 p-6">
        <h1 className="text-xl font-semibold">
          Não foi possível carregar a página.
        </h1>
        <p className="mt-3 text-slate-300">
          Ocorreu um erro inesperado. Tente novamente.
        </p>
        <button
          type="button"
          onClick={retry}
          className="mt-5 rounded-lg bg-blue-600 px-4 py-2 font-semibold hover:bg-blue-500"
        >
          Tentar novamente
        </button>
      </div>
    </main>
  );
}
