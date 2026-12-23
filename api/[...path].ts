/// <reference path="../backend/src/types/express.d.ts" />
import { initApi } from '../backend/src/app';

let appPromise: ReturnType<typeof initApi> | undefined;

export default async function handler(req: any, res: any): Promise<void> {
  const requestPath = String(req.url ?? req.originalUrl ?? '').split('?')[0].replace(/\/+$/, '');
  // Vercel may pass either the full /api/... path or the catch-all remainder.
  // Health must work in the no-database prototype deployment.
  if (requestPath === '/api/health' || requestPath === '/health' || requestPath.endsWith('/api/health')) {
    res.status(200).json({
      status: 'ok',
      service: 'cici-gyde-hms-api',
      mode: 'demo',
      time: new Date().toISOString(),
    });
    return;
  }

  appPromise ??= initApi();
  const app = await appPromise;
  return app(req, res);
}
