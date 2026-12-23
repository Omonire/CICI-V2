import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

export type VisitStatus =
  | 'registered'
  | 'vitals_pending'
  | 'vitals_completed'
  | 'ready_for_doctor'
  | 'in_consultation'
  | 'completed'
  | 'cancelled';

@Entity('visits')
export class Visit {
  @PrimaryColumn('varchar')
  id!: string;

  @Index({ unique: true })
  @Column('varchar')
  visitNumber!: string;

  @Index()
  @Column('varchar')
  patientId!: string;

  @Column('varchar')
  patientName!: string;

  @Column('varchar', { nullable: true })
  patientUid!: string | null;

  @Column('varchar', { default: 'outpatient' })
  visitType!: string;

  @Index()
  @Column('varchar', { default: 'registered' })
  status!: VisitStatus;

  @Column('text', { nullable: true })
  reason!: string | null;

  @Column('text', { nullable: true })
  notes!: string | null;

  @Column('varchar', { nullable: true })
  assignedDoctorId!: string | null;

  @Column('varchar', { nullable: true })
  createdBy!: string | null;

  @Column('datetime', { nullable: true })
  completedAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
