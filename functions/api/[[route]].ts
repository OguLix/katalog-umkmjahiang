/**
 * Cloudflare Pages Functions Entrypoint (Workers Runtime / workerd)
 * Menangani seluruh route `/api/*` menggunakan Web Standard Request/Response.
 */
import { handleApiRequest } from '../../server/app.ts';
import type { ServerEnv } from '../../server/types.ts';

interface CloudflarePagesContext {
  request: Request;
  env: ServerEnv;
}

export const onRequest = async (
  context: CloudflarePagesContext
): Promise<Response> => {
  try {
    return await handleApiRequest(context.request, {
      ...context.env,
      CF_PAGES: '1',
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unhandled error';
    console.error(
      JSON.stringify({
        level: 'fatal',
        adapter: 'cloudflare-pages',
        url: context.request.url,
        error: msg,
      })
    );
    return Response.json(
      { error: 'Terjadi kesalahan internal pada server.' },
      { status: 500 }
    );
  }
};
