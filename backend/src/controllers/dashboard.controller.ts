import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { User } from '../entities/User';
import { ActivityLog } from '../entities/ActivityLog';
import { Patient } from '../entities/Patient';
import { Visit } from '../entities/Visit';
import { Invoice } from '../entities/Invoice';
import { Appointment } from '../entities/Appointment';
import { LabRequest } from '../entities/LabRequest';
import { Prescription } from '../entities/Prescription';
import { asyncHandler } from '../utils/errors';

function startOfToday() {
  const d = new Date(); d.setHours(0,0,0,0); return d;
}

export const overview = asyncHandler(async (req: Request, res: Response) => {
  const userRepo = AppDataSource.getRepository(User);
  const activityRepo = AppDataSource.getRepository(ActivityLog);
  const patientRepo = AppDataSource.getRepository(Patient);
  const visitRepo = AppDataSource.getRepository(Visit);
  const invoiceRepo = AppDataSource.getRepository(Invoice);
  const apptRepo = AppDataSource.getRepository(Appointment);
  const labRepo = AppDataSource.getRepository(LabRequest);
  const rxRepo = AppDataSource.getRepository(Prescription);

  const today = startOfToday();

  const [staffCount, recent, patientCount, activeVisits, pendingBills, todayVisits, todayAppts, pendingLab, pendingRx] = await Promise.all([
    userRepo.count({ where: { status: 'active' } }),
    activityRepo.find({ order: { createdAt: 'DESC' }, take: 10 }),
    patientRepo.count(),
    visitRepo.count({ where: [{ status: 'registered' }, { status: 'vitals_pending' }, { status: 'vitals_completed' }, { status: 'ready_for_doctor' }, { status: 'in_consultation' }] as any }),
    invoiceRepo.count({ where: [{ status: 'pending' }, { status: 'partially_paid' }] as any }),
    visitRepo.createQueryBuilder('v').where('v.createdAt >= :today', { today }).getCount(),
    apptRepo.createQueryBuilder('a').where('a.appointmentDate = :d', { d: today.toISOString().slice(0,10) }).getCount(),
    labRepo.count({ where: [{ status: 'requested' }, { status: 'sample_collected' }, { status: 'in_progress' }] as any }),
    rxRepo.count({ where: [{ status: 'pending' }, { status: 'paid' }] as any }),
  ]);

  // rough "today" visits count via sqlite-compatible compare
  const visitsToday = await visitRepo.createQueryBuilder('v').where("date(v.createdAt) = date('now')").getCount().catch(()=>todayVisits);

  res.json({
    role: req.user?.role ?? null,
    stats: {
      activeStaff: staffCount,
      totalPatients: patientCount,
      patientsToday: visitsToday,
      activeVisits,
      pendingBills,
      appointmentsToday: todayAppts,
      pendingLab,
      pendingPrescriptions: pendingRx,
    },
    activity: recent.map((entry) => ({
      id: entry.id,
      action: entry.action,
      userId: entry.userId,
      entityType: entry.entityType,
      entityId: entry.entityId,
      createdAt: entry.createdAt,
    })),
  });
});
