import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

export enum UserRole {
  USER = 'user',
  PRO = 'pro',
  AGENCY = 'agency',
  ADMIN = 'admin',
}

export enum PlanType {
  FREE = 'free',
  CREATOR = 'creator',
  PRO = 'pro',
  AGENCY = 'agency',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  name: string;

  @Column({ unique: true, length: 255 })
  email: string;

  @Column({ select: false })
  password: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.USER,
  })
  role: UserRole;

  @Column({
    type: 'enum',
    enum: PlanType,
    default: PlanType.FREE,
  })
  plan: PlanType;

  @Column({ default: 50 })
  credits: number;

  @Column({ nullable: true, length: 500 })
  avatar: string;

  @Column({ default: false })
  emailVerified: boolean;

  @Column({ nullable: true, length: 500 })
  emailVerificationToken: string;

  @Column({ nullable: true, length: 500 })
  passwordResetToken: string;

  @Column({ nullable: true, type: 'timestamp' })
  passwordResetExpires: Date;

  @Column({ nullable: true, length: 500 })
  refreshToken: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}