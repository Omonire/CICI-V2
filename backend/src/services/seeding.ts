import bcrypt from 'bcryptjs';
import { AppDataSource, initDatabase } from '../config/data-source';
import { User, UserRole } from '../entities/User';
import { genUuid } from '../utils/ids';

interface DemoAccount {
  email: string;
  password: string;
  name: string;
  role: UserRole;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  { email: 'admin@cici-gyde.test', password: 'Admin123!', name: 'Cici-Gyde Admin', role: 'superadmin' },
  { email: 'doctor@cici-gyde.test', password: 'Doctor123!', name: 'Dr. Adaeze Okafor', role: 'doctor' },
  { email: 'nurse@cici-gyde.test', password: 'Nurse123!', name: 'Nurse Grace Edo', role: 'nurse' },
  { email: 'pharmacist@cici-gyde.test', password: 'Pharm123!', name: 'Pharm. Tunde Bello', role: 'pharmacist' },
  { email: 'lab@cici-gyde.test', password: 'Lab123!', name: 'Lab Scientist Ini Udo', role: 'lab_scientist' },
  { email: 'reception@cici-gyde.test', password: 'Recep123!', name: 'Receptionist Joy Ige', role: 'receptionist' },
  { email: 'cashier@cici-gyde.test', password: 'Cashier123!', name: 'Cashier Emeka Nwosu', role: 'cashier' },
  { email: 'records@cici-gyde.test', password: 'Records123!', name: 'Records Officer Funmi Adebayo', role: 'records_officer' },
];

export async function runSeed(): Promise<{ created: number; existing: number }> {
  await initDatabase();
  const repo = AppDataSource.getRepository(User);
  let created = 0;
  let existing = 0;

  for (const account of DEMO_ACCOUNTS) {
    const found = await repo.findOne({ where: { email: account.email } });
    if (found) {
      existing += 1;
      continue;
    }
    const user = repo.create({
      id: genUuid(),
      email: account.email,
      password: await bcrypt.hash(account.password, 10),
      name: account.name,
      role: account.role,
      status: 'active' as const,
    });
    await repo.save(user);
    created += 1;
  }
  return { created, existing };
}

if (require.main === module) {
  runSeed()
    .then((r) => console.log(`[seed] created ${r.created}, already present ${r.existing}`))
    .catch((err) => {
      console.error('[seed] failed:', err);
      process.exitCode = 1;
    });
}
