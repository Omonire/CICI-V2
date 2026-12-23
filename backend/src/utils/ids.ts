import { randomUUID } from 'crypto';

export function genUuid(): string {
  return randomUUID();
}
