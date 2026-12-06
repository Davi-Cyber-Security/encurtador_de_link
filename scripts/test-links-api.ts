import { strict as assert } from 'node:assert';
import { DELETE, GET, POST } from '../app/api/links/route';

const apiUrl = 'http://localhost/api/links';

async function testarApi(): Promise<void> {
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
    console.log('Testes da API de links concluídos.');
  } finally {
    await DELETE(new Request(`${apiUrl}?code=${code}`, { method: 'DELETE' }));
  }
}

testarApi().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
