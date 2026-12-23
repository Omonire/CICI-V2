import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

export type RxStatus = 'pending' | 'paid' | 'dispensed' | 'cancelled';

@Entity('prescriptions')
export class Prescription {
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

  @Column('varchar', { nullable: true })
  medicineId!: string | null;
  @Column('varchar')
  medicineName!: string;

  @Column('varchar', { nullable: true })
  dosage!: string | null;
  @Column('varchar', { nullable: true })
  frequency!: string | null;
  @Column('varchar', { nullable: true })
  duration!: string | null;
  @Column('int', { default: 1 })
  quantity!: number;

  @Column('text', { nullable: true })
  instructions!: string | null;

  @Index()
  @Column('varchar', { default: 'pending' })
  status!: RxStatus;

  @Column('varchar', { nullable: true })
  prescribedBy!: string | null;
  @Column('varchar', { nullable: true })
  dispensedBy!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
