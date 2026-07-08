import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Competition } from '../../competitions/entities/competition.entity';

@Entity('teams')
export class Team {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  apiId: number;

  @Column({ length: 150 })
  name: string;

  @Column({ length: 50, nullable: true })
  shortName: string;

  @Column({ nullable: true, length: 500 })
  logo: string;

  @Column({ length: 100, nullable: true })
  country: string;

  @Column({ nullable: true })
  founded: number;

  @Column({ length: 200, nullable: true })
  stadium: string;

  @Column({ nullable: true })
  stadiumCapacity: number;

  @Column({ nullable: true })
  competitionId: number;

  @ManyToOne(() => Competition, { nullable: true, eager: false })
  @JoinColumn({ name: 'competitionId' })
  competition: Competition;

  // Cached form string e.g. "W W D L W"
  @Column({ length: 20, nullable: true })
  recentForm: string;

  @Column({ type: 'jsonb', nullable: true })
  statistics: Record<string, unknown>;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}