import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

export type AppointmentStatus = 'scheduled' | 'checked_in' | 'completed' | 'cancelled' | 'no_show';

@Entity('appointments')
export class Appointment {
  @PrimaryColumn('varchar')
  id!: string;

  @Index()
  @Column('varchar')
  patientId!: string;
  @Column('varchar')
  patientName!: string;

  @Column('varchar', { nullable: true })
  doctorId!: string | null;
  @Column('varchar', { nullable: true })
  doctorName!: string | null;

  @Index()
  @Column('varchar')
  appointmentDate!: string; // ISO date

  @Column('varchar', { nullable: true })
  appointmentTime!: string | null;

  @Column('varchar', { default: 'consultation' })
  type!: string;

  @Index()
  @Column('varchar', { default: 'scheduled' })
  status!: AppointmentStatus;

  @Column('text', { nullable: true })
  reason!: string | null;
  @Column('text', { nullable: true })
  notes!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
