import { Entity, PrimaryColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('vitals')
export class Vital {
  @PrimaryColumn('varchar')
  id!: string;

  @Index()
  @Column('varchar')
  visitId!: string;

  @Index()
  @Column('varchar')
  patientId!: string;

  @Column('varchar', { nullable: true })
  temperature!: string | null;
  @Column('varchar', { nullable: true })
  bloodPressure!: string | null;
  @Column('varchar', { nullable: true })
  pulse!: string | null;
  @Column('varchar', { nullable: true })
  respiratoryRate!: string | null;
  @Column('varchar', { nullable: true })
  weight!: string | null;
  @Column('varchar', { nullable: true })
  height!: string | null;
  @Column('varchar', { nullable: true })
  oxygenSaturation!: string | null;
  @Column('text', { nullable: true })
  notes!: string | null;

  @Column('varchar', { nullable: true })
  recordedBy!: string | null;

  @CreateDateColumn()
  createdAt!: Date;
}
