import { findLink, linkTable } from '../../src/lib/services/link-service';

/** Redireciona o visitante e registra o acesso. */
export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const link = findLink(code);

  if (!link) {
    return new Response('Link não encontrado.', {
      status: 404,
    });
  }

  // Atualiza a quantidade de acessos na HashTable.
  linkTable.insert(code, {
    ...link,
    clicks: link.clicks + 1,
  });

  return Response.redirect(link.originalUrl, 307);
}
