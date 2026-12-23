import { env } from './config/env';
import { initApi } from './app';
import { AppDataSource } from './config/data-source';

async function main() {
  try {
    const app = await initApi();
    app.listen(env.port, () => {
      console.log(`[cici-gyde-hms-api] listening on http://127.0.0.1:${env.port} (${env.dbType})`);
    });
  } catch (err) {
    console.error('[api] startup failed:', err);
    await AppDataSource.destroy().catch(() => undefined);
    process.exit(1);
  }
}

void main();
