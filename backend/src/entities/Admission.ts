import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

export type AdmissionStatus = 'requested' | 'active' | 'discharged' | 'cancelled';

@Entity('admissions')
export class Admission {
  @PrimaryColumn('varchar')
  id!: string;

  @Index()
  @Column('varchar')
  patientId!: string;
  @Column('varchar')
  patientName!: string;

  @Column('varchar', { nullable: true })
  visitId!: string | null;

  @Column('varchar', { nullable: true })
  ward!: string | null;
  @Column('varchar', { nullable: true })
  bed!: string | null;

  @Index()
  @Column('varchar', { default: 'requested' })
  status!: AdmissionStatus;

  @Column('text', { nullable: true })
  reason!: string | null;
  @Column('text', { nullable: true })
  diagnosis!: string | null;
  @Column('text', { nullable: true })
  dischargeSummary!: string | null;

  @Column('varchar', { nullable: true })
  admittedBy!: string | null;

  @Column('datetime', { nullable: true })
  dischargedAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
