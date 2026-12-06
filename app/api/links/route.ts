import {
  createLink,
  deleteLink,
  findLink,
  InvalidUrlError,
  listLinks,
  linkTable,
} from '../../../src/lib/services/link-service';

export async function GET(request: Request) {
  try {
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
        return Response.json(
          { error: 'Link não encontrado.' },
          { status: 404 }
        );
      }

      return Response.json({ link });
    }

    return Response.json({
      links: listLinks(),
      buckets: linkTable.getStructureReport(),
      occupancy: linkTable.getOccupancyReport(),
      size: linkTable.size(),
    });
  } catch (error) {
    console.error('Erro ao consultar links:', error);
    return Response.json(
      { error: 'Não foi possível consultar os links. Tente novamente.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      console.error('Erro ao ler cadastro de link:', error);
      return Response.json(
        { error: 'Não foi possível cadastrar o link. Tente novamente.' },
        { status: 500 }
      );
    }
    return Response.json(
      { error: 'Dados da requisição inválidos.' },
      { status: 400 }
    );
  }

  if (
    typeof body !== 'object' ||
    body === null ||
    !('url' in body) ||
    typeof body.url !== 'string' ||
    !body.url.trim()
  ) {
    return Response.json({ error: 'Informe uma URL.' }, { status: 400 });
  }

  try {
    const link = createLink(body.url);
    return Response.json({ link }, { status: 201 });
  } catch (error) {
    if (error instanceof InvalidUrlError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    console.error('Erro ao cadastrar link:', error);
    return Response.json(
      { error: 'Não foi possível cadastrar o link. Tente novamente.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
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
  } catch (error) {
    console.error('Erro ao remover link:', error);
    return Response.json(
      { error: 'Não foi possível remover o link. Tente novamente.' },
      { status: 500 }
    );
  }
}
