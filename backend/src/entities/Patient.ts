import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('patients')
export class Patient {
  @PrimaryColumn('varchar')
  id!: string;

  @Index({ unique: true })
  @Column('varchar')
  patientUid!: string; // CGMC-XXXXXX

  @Column('varchar')
  firstName!: string;

  @Column('varchar')
  lastName!: string;

  @Column('varchar', { nullable: true })
  middleName!: string | null;

  @Column('varchar')
  gender!: string;

  @Column('varchar', { nullable: true })
  dateOfBirth!: string | null; // ISO date

  @Column('varchar', { nullable: true })
  phone!: string | null;

  @Column('varchar', { nullable: true })
  email!: string | null;

  @Column('text', { nullable: true })
  address!: string | null;

  @Column('varchar', { nullable: true })
  bloodGroup!: string | null;

  @Column('varchar', { nullable: true })
  genotype!: string | null;

  @Column('text', { nullable: true })
  allergies!: string | null;

  @Column('text', { nullable: true })
  medicalHistory!: string | null;

  @Column('varchar', { nullable: true })
  nextOfKinName!: string | null;

  @Column('varchar', { nullable: true })
  nextOfKinPhone!: string | null;

  @Column('varchar', { nullable: true })
  nextOfKinRelation!: string | null;

  @Column('varchar', { default: 'active' })
  status!: 'active' | 'inactive';

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
