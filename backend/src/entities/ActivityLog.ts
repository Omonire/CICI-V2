import { Entity, PrimaryColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('activity_logs')
export class ActivityLog {
  @PrimaryColumn('varchar')
  id!: string;

  @Column('varchar')
  action!: string;

  @Index()
  @Column('varchar', { nullable: true })
  userId!: string | null;

  @Column('varchar', { nullable: true })
  entityType!: string | null;

  @Column('varchar', { nullable: true })
  entityId!: string | null;

  @Column('text', { nullable: true })
  details!: string | null;

  @CreateDateColumn()
  createdAt!: Date;
}
