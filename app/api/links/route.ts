import {
  createLink,
  deleteLink,
  findLink,
  listLinks,
  linkTable,
} from '../../../src/lib/services/link-service';

/** Consulta um código ou lista os links e a situação dos buckets. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  if (searchParams.has('code')) {
    const code = searchParams.get('code')?.trim();

    if (!code) {
      return Response.json(
        { error: 'Informe o código do link.' },
        { status: 400 }
      );
    }

    const link = findLink(code);

    if (!link) {
      return Response.json({ error: 'Link não encontrado.' }, { status: 404 });
    }

    return Response.json({ link });
  }

  return Response.json({
    links: listLinks(),
    buckets: linkTable.getStructureReport(),
    occupancy: linkTable.getOccupancyReport(),
    size: linkTable.size(),
  });
}

/** Cadastra um novo link. */
export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (typeof body.url !== 'string' || !body.url.trim()) {
      return Response.json({ error: 'Informe uma URL.' }, { status: 400 });
    }

    const link = createLink(body.url);

    return Response.json({ link }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Erro ao cadastrar link.';

    return Response.json({ error: message }, { status: 400 });
  }
}

/** Remove um link pelo código curto. */
export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code')?.trim();

  if (!code) {
    return Response.json(
      { error: 'Informe o código do link.' },
      { status: 400 }
    );
  }

  const removed = deleteLink(code);

  if (!removed) {
    return Response.json({ error: 'Link não encontrado.' }, { status: 404 });
  }

  return Response.json({ message: 'Link removido com sucesso.' });
}
