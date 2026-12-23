import 'reflect-metadata';
import express, { Express } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { AppDataSource, initDatabase } from './config/data-source';
import { runSeed } from './services/seeding';
import { authenticate } from './middleware/auth';
import { errorHandler, notFoundHandler } from './middleware/error';
import authRoutes from './routes/auth';
import dashboardRoutes from './routes/dashboard';
import patientsRoutes from './routes/patients';
import visitsRoutes from './routes/visits';
import vitalsRoutes from './routes/vitals';
import encountersRoutes from './routes/encounters';
import labRoutes from './routes/lab';
import pharmacyRoutes from './routes/pharmacy';
import billingRoutes from './routes/billing';
import appointmentsRoutes from './routes/appointments';
import admissionsRoutes from './routes/admissions';
import staffRoutes from './routes/staff';
import activityRoutes from './routes/activity';

let cachedApp: Express | null = null;
let dbReady: Promise<void> | null = null;

async function ensureReady(): Promise<void> {
  if (!dbReady) {
    dbReady = (async () => {
      await initDatabase();
      if (env.seedOnStartup) {
        try {
          await runSeed();
        } catch (err) {
          console.error('[seed] non-fatal startup failure:', err);
        }
      }
    })();
  }
  try {
    await dbReady;
  } catch (err) {
    dbReady = null;
    throw err;
  }
}

export function createApp(): Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(
    cors({
      origin: env.isProd ? (process.env.FRONTEND_ORIGIN?.split(',') ?? true) : true,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'cici-gyde-hms-api', time: new Date().toISOString() });
  });

  app.use('/api/auth', authRoutes);

  app.use('/api', authenticate);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/patients', patientsRoutes);
  app.use('/api/visits', visitsRoutes);
  app.use('/api/vitals', vitalsRoutes);
  app.use('/api/encounters', encountersRoutes);
  app.use('/api/lab', labRoutes);
  app.use('/api/pharmacy', pharmacyRoutes);
  app.use('/api/billing', billingRoutes);
  app.use('/api/appointments', appointmentsRoutes);
  app.use('/api/admissions', admissionsRoutes);
  app.use('/api/staff', staffRoutes);
  app.use('/api/activity', activityRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);
  (app as any).timeout = 30_000;
  return app;
}

export async function initApi(): Promise<Express> {
  await ensureReady();
  if (!cachedApp) cachedApp = createApp();
  return cachedApp;
}

export default async function handler(req: any, res: any): Promise<void> {
  const app = await initApi();
  return app(req, res);
}
