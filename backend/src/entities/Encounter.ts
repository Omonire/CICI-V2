import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('encounters')
export class Encounter {
  @PrimaryColumn('varchar')
  id!: string;

  @Index()
  @Column('varchar')
  visitId!: string;

  @Index()
  @Column('varchar')
  patientId!: string;

  @Column('varchar', { nullable: true })
  doctorId!: string | null;
  @Column('varchar', { nullable: true })
  doctorName!: string | null;

  @Column('text', { nullable: true })
  chiefComplaint!: string | null;
  @Column('text', { nullable: true })
  symptoms!: string | null;
  @Column('text', { nullable: true })
  diagnosis!: string | null;
  @Column('text', { nullable: true })
  treatmentPlan!: string | null;
  @Column('text', { nullable: true })
  notes!: string | null;

  @Column('varchar', { default: 'in_progress' })
  status!: 'in_progress' | 'completed';

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
