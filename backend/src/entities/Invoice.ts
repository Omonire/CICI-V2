import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

export type InvoiceStatus = 'pending' | 'partially_paid' | 'paid' | 'cancelled';

@Entity('invoices')
export class Invoice {
  @PrimaryColumn('varchar')
  id!: string;

  @Index({ unique: true })
  @Column('varchar')
  invoiceNumber!: string;

  @Index()
  @Column('varchar')
  patientId!: string;
  @Column('varchar')
  patientName!: string;

  @Column('varchar', { nullable: true })
  visitId!: string | null;

  @Column('text')
  description!: string;

  @Column('real', { default: 0 })
  totalAmount!: number;
  @Column('real', { default: 0 })
  amountPaid!: number;

  @Index()
  @Column('varchar', { default: 'pending' })
  status!: InvoiceStatus;

  @Column('varchar', { nullable: true })
  paymentMethod!: string | null; // cash/pos/transfer

  @Column('varchar', { nullable: true })
  createdBy!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
