/**
 * Vercel Functions Entrypoint (Node.js on Fluid Compute)
 * Menangani seluruh route `/api/*` menggunakan Web Standard Request/Response.
 */
import { handleApiRequest } from '../server/app.ts';
import type { ServerEnv } from '../server/types.ts';

async function forward(request: Request): Promise<Response> {
  try {
    return await handleApiRequest(request, process.env as ServerEnv);
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unhandled error';
    console.error(
      JSON.stringify({
        level: 'fatal',
        adapter: 'vercel',
        url: request.url,
        error: msg,
      })
    );
    return Response.json(
      { error: 'Terjadi kesalahan internal pada server.' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request): Promise<Response> {
  return forward(request);
}

export async function POST(request: Request): Promise<Response> {
  return forward(request);
}

export async function PUT(request: Request): Promise<Response> {
  return forward(request);
}

export async function PATCH(request: Request): Promise<Response> {
  return forward(request);
}

export async function DELETE(request: Request): Promise<Response> {
  return forward(request);
}

export async function OPTIONS(request: Request): Promise<Response> {
  return forward(request);
}
