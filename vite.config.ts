import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import { defineConfig, loadEnv, type Plugin } from 'vite';

/**
 * Middleware pengembangan lokal agar `npm run dev` menjalankan router `/api/*`
 * yang sama persis dengan Vercel Functions & Cloudflare Pages Functions.
 */
function localPortableApiPlugin(mode: string): Plugin {
  return {
    name: 'local-portable-api',
    configureServer(server) {
      const env = {
        ...process.env,
        ...loadEnv(mode, process.cwd(), ''),
      };

      server.middlewares.use(
        async (req: IncomingMessage, res: ServerResponse, next) => {
          if (!req.url || !req.url.startsWith('/api/')) {
            next();
            return;
          }

          try {
            const { handleApiRequest } = await import('./server/app.ts');
            const host = req.headers.host || 'localhost:3000';
            const fullUrl = `http://${host}${req.url}`;

            const headers = new Headers();
            for (const [key, value] of Object.entries(req.headers)) {
              if (Array.isArray(value)) {
                for (const v of value) headers.append(key, v);
              } else if (typeof value === 'string') {
                headers.set(key, value);
              }
            }

            const method = (req.method || 'GET').toUpperCase();
            let bodyBuffer: Buffer | undefined;
            if (method !== 'GET' && method !== 'HEAD') {
              const chunks: Buffer[] = [];
              for await (const chunk of req) {
                chunks.push(
                  Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
                );
              }
              bodyBuffer = Buffer.concat(chunks);
            }

            const webReq = new Request(fullUrl, {
              method,
              headers,
              body:
                bodyBuffer && bodyBuffer.length > 0
                  ? new Uint8Array(bodyBuffer)
                  : undefined,
            });

            const webRes = await handleApiRequest(webReq, env);
            res.statusCode = webRes.status;
            webRes.headers.forEach((val, key) => {
              res.setHeader(key, val);
            });
            const arrayBuf = await webRes.arrayBuffer();
            res.end(Buffer.from(arrayBuf));
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error:
                  err instanceof Error ? err.message : 'Local API Dev Error',
              })
            );
          }
        }
      );
    },
  };
}

export default defineConfig(({ mode }) => ({
  base: '/',
  plugins: [react(), tailwindcss(), localPortableApiPlugin(mode)],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, '.'),
    },
  },
  server: {
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
}));
