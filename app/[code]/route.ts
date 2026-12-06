import { findLink, linkTable } from '../../src/lib/services/link-service';

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const link = code.trim() ? findLink(code) : undefined;

    if (!link) {
      return new Response('Link não encontrado.', { status: 404 });
    }

    linkTable.insert(code, {
      ...link,
      clicks: link.clicks + 1,
    });

    return Response.redirect(link.originalUrl, 307);
  } catch (error) {
    console.error('Erro ao redirecionar link:', error);
    return new Response('Não foi possível acessar o link. Tente novamente.', {
      status: 500,
    });
  }
}
