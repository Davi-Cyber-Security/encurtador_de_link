import { strict as assert } from 'node:assert';
import { DELETE, GET, POST } from '../app/api/links/route';
import { GET as redirect } from '../app/[code]/route';
import { linkTable } from '../src/lib/services/link-service';

const apiUrl = 'http://localhost/api/links';

async function testarApi(): Promise<void> {
  for (const body of ['null', '{}', '{"url":"   "}', '{"url":123}', '{']) {
    const response = await POST(
      new Request(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      })
    );
    assert.equal(response.status, 400);
    assert.equal(
      typeof ((await response.json()) as { error: unknown }).error,
      'string'
    );
  }

  for (const url of ['não é uma url', 'ftp://example.com']) {
    const response = await POST(
      new Request(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
    );
    assert.equal(response.status, 400);
    assert.equal(
      typeof ((await response.json()) as { error: unknown }).error,
      'string'
    );
  }

  const created = await POST(
    new Request(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'https://example.com/teste' }),
    })
  );
  assert.equal(created.status, 201);
  const { link } = (await created.json()) as {
    link: { shortCode: string; originalUrl: string };
  };
  const code = encodeURIComponent(link.shortCode);

  try {
    const listed = await GET(new Request(apiUrl));
    const data = (await listed.json()) as {
      links: Array<{ shortCode: string }>;
      buckets: unknown[];
    };
    assert.equal(listed.status, 200);
    assert.ok(data.links.some((item) => item.shortCode === link.shortCode));
    assert.equal(data.buckets.length, 32);

    const found = await GET(new Request(`${apiUrl}?code=${code}`));
    assert.equal(found.status, 200);
    const result = (await found.json()) as { link: typeof link };
    assert.equal(result.link.originalUrl, link.originalUrl);

    const destination = await redirect(
      new Request(`http://localhost/${code}`),
      {
        params: Promise.resolve({ code: link.shortCode }),
      }
    );
    assert.equal(destination.status, 307);
    assert.equal(destination.headers.get('location'), link.originalUrl);
    const afterRedirect = await GET(new Request(`${apiUrl}?code=${code}`));
    const updated = (await afterRedirect.json()) as {
      link: { clicks: number };
    };
    assert.equal(updated.link.clicks, 1);
    assert.equal(
      (
        await redirect(new Request('http://localhost/%20'), {
          params: Promise.resolve({ code: ' ' }),
        })
      ).status,
      404
    );

    const missing = await GET(new Request(`${apiUrl}?code=inexistente`));
    assert.equal(missing.status, 404);
    assert.equal((await GET(new Request(`${apiUrl}?code=%20%20`))).status, 400);
    assert.equal(
      (await DELETE(new Request(`${apiUrl}?code=%20%20`, { method: 'DELETE' })))
        .status,
      400
    );

    const removed = await DELETE(
      new Request(`${apiUrl}?code=${code}`, { method: 'DELETE' })
    );
    assert.equal(removed.status, 200);
    assert.equal(
      (await GET(new Request(`${apiUrl}?code=${code}`))).status,
      404
    );
    assert.equal(
      (
        await DELETE(
          new Request(`${apiUrl}?code=${code}`, { method: 'DELETE' })
        )
      ).status,
      404
    );

    const originalGet = linkTable.get;
    try {
      linkTable.get = () => {
        throw new Error('Falha simulada');
      };
      const failed = await GET(new Request(`${apiUrl}?code=${code}`));
      assert.equal(failed.status, 500);
      assert.deepEqual(await failed.json(), {
        error: 'Não foi possível consultar os links. Tente novamente.',
      });
    } finally {
      linkTable.get = originalGet;
    }

    console.log('Testes da API de links concluídos.');
  } finally {
    await DELETE(new Request(`${apiUrl}?code=${code}`, { method: 'DELETE' }));
  }
}

testarApi().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
