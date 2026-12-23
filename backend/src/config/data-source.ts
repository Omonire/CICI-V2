import 'reflect-metadata';
import { DataSource } from 'typeorm';
import path from 'path';
import fs from 'fs';
import { env } from './env';
import { User } from '../entities/User';
import { ActivityLog } from '../entities/ActivityLog';
import { Patient } from '../entities/Patient';
import { Visit } from '../entities/Visit';
import { Vital } from '../entities/Vital';
import { Encounter } from '../entities/Encounter';
import { LabRequest } from '../entities/LabRequest';
import { Medicine } from '../entities/Medicine';
import { Prescription } from '../entities/Prescription';
import { Invoice } from '../entities/Invoice';
import { Appointment } from '../entities/Appointment';
import { Admission } from '../entities/Admission';

export const entities = [
  User, ActivityLog, Patient, Visit, Vital, Encounter, LabRequest, Medicine, Prescription, Invoice, Appointment, Admission,
];

const sqlitePath = env.databaseUrl
  ? env.databaseUrl.replace(/^sqlite:/, '')
  : path.resolve(__dirname, '../../data/cici-gyde.sqlite');

if (env.dbType === 'sqlite' && sqlitePath !== ':memory:') {
  fs.mkdirSync(path.dirname(path.resolve(sqlitePath)), { recursive: true });
}

export const AppDataSource = new DataSource(
  env.dbType === 'sqlite'
    ? {
        type: 'sqlite',
        database: sqlitePath,
        entities,
        synchronize: true,
        logging: false,
      }
    : {
        type: 'postgres',
        url: env.databaseUrl || undefined,
        host: env.databaseUrl ? undefined : (process.env.DB_HOST ?? 'localhost'),
        port: Number(process.env.DB_PORT ?? 5432),
        username: process.env.DB_USER ?? 'postgres',
        password: process.env.DB_PASSWORD ?? '',
        database: process.env.DB_NAME ?? 'cici_gyde_hms',
        ssl: process.env.DB_SSL === 'disable' ? false : { rejectUnauthorized: false },
        entities,
        synchronize: true,
        logging: false,
        extra: { pool: { min: 0, max: 25, acquireTimeoutMillis: 30_000, idleTimeoutMillis: 30_000 } },
      }
);

export async function initDatabase(): Promise<DataSource> {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }
  return AppDataSource;
}
