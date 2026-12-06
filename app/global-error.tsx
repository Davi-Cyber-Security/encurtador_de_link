'use client';

import ErrorPage from './error';
import './globals.css';

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="pt-BR">
      <body>
        <ErrorPage error={error} retry={retry} />
      </body>
    </html>
  );
}
