import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('medicines')
export class Medicine {
  @PrimaryColumn('varchar')
  id!: string;

  @Column('varchar')
  name!: string;

  @Column('varchar', { nullable: true })
  genericName!: string | null;

  @Column('varchar', { nullable: true })
  category!: string | null;

  @Column('varchar', { nullable: true })
  unit!: string | null;

  @Column('int', { default: 0 })
  stock!: number;

  @Column('int', { default: 10 })
  reorderLevel!: number;

  @Column('real', { default: 0 })
  unitPrice!: number;

  @Column('varchar', { nullable: true })
  expiryDate!: string | null;

  @Column('varchar', { default: 'active' })
  status!: 'active' | 'inactive';

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
