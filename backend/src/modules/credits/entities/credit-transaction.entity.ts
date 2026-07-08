import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum CreditTransactionType {
  PURCHASE = 'purchase',
  CONSUME = 'consume',
  REFUND = 'refund',
  BONUS = 'bonus',
  WELCOME = 'welcome',
}

@Entity('credit_transactions')
export class CreditTransaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'int' })
  amount: number;

  @Column({
    type: 'enum',
    enum: CreditTransactionType,
  })
  transactionType: CreditTransactionType;

  @Column({ length: 500 })
  description: string;

  @Column({ nullable: true, length: 100 })
  assetType: string;

  @CreateDateColumn()
  createdAt: Date;
}