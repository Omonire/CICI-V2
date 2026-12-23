import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export type UserRole =
  | 'superadmin'
  | 'admin'
  | 'doctor'
  | 'nurse'
  | 'pharmacist'
  | 'lab_scientist'
  | 'receptionist'
  | 'cashier'
  | 'records_officer';

@Entity('users')
export class User {
  @PrimaryColumn('varchar')
  id!: string;

  @Column('varchar', { unique: true })
  email!: string;

  @Column('varchar')
  password!: string;

  @Column('varchar', { nullable: true })
  name!: string | null;

  @Column('varchar', { default: 'admin' })
  role!: UserRole;

  @Column('varchar', { default: 'active' })
  status!: 'active' | 'disabled';

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  toSafeJSON() {
    return {
      id: this.id,
      email: this.email,
      name: this.name,
      role: this.role,
      status: this.status,
      createdAt: this.createdAt,
    };
  }
}
