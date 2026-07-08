import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum InvoiceStatus {
  PAID    = 'paid',
  OPEN    = 'open',
  VOID    = 'void',
  FAILED  = 'failed',
}

@Entity('invoices')
export class Invoice {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ nullable: true, length: 100 })
  stripeInvoiceId: string;

  @Column({ type: 'int' })
  amount: number; // cents

  @Column({ length: 10, default: 'usd' })
  currency: string;

  @Column({
    type: 'enum',
    enum: InvoiceStatus,
    default: InvoiceStatus.OPEN,
  })
  status: InvoiceStatus;

  @Column({ length: 200, nullable: true })
  description: string;

  @Column({ nullable: true, length: 500 })
  invoicePdfUrl: string;

  @CreateDateColumn()
  createdAt: Date;
}