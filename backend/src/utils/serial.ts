import { AppDataSource } from '../config/data-source';

export async function nextNumber(prefix: string, entityName: string, field: string): Promise<string> {
  // simple count-based sequence; good enough for demo/single-node
  const repo = AppDataSource.getRepository(entityName);
  const count = await repo.count();
  const n = String(count + 1).padStart(6, '0');
  return `${prefix}-${n}`;
}
