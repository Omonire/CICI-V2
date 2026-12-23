import { initApi } from '../backend/src/app';

// Cache the initialized Express app across warm Vercel function invocations.
let appPromise: ReturnType<typeof initApi> | undefined;

export default async function handler(req: any, res: any): Promise<void> {
  appPromise ??= initApi();
  const app = await appPromise;
  return app(req, res);
}
