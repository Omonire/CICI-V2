import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

export type LabStatus = 'requested' | 'sample_collected' | 'in_progress' | 'result_ready' | 'verified' | 'cancelled';

@Entity('lab_requests')
export class LabRequest {
  @PrimaryColumn('varchar')
  id!: string;

  @Index()
  @Column('varchar')
  patientId!: string;
  @Column('varchar')
  patientName!: string;

  @Index()
  @Column('varchar', { nullable: true })
  visitId!: string | null;

  @Column('varchar')
  testName!: string;

  @Column('varchar', { nullable: true })
  priority!: string | null;

  @Index()
  @Column('varchar', { default: 'requested' })
  status!: LabStatus;

  @Column('text', { nullable: true })
  clinicalNotes!: string | null;

  @Column('text', { nullable: true })
  result!: string | null;
  @Column('varchar', { nullable: true })
  resultFlag!: string | null; // normal/abnormal

  @Column('varchar', { nullable: true })
  requestedBy!: string | null;
  @Column('varchar', { nullable: true })
  recordedBy!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
