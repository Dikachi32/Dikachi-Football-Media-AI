import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Team } from '../../teams/entities/team.entity';

export enum PlayerPosition {
  GOALKEEPER = 'Goalkeeper',
  DEFENDER = 'Defender',
  MIDFIELDER = 'Midfielder',
  ATTACKER = 'Attacker',
}

@Entity('players')
export class Player {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  apiId: number;

  @Column({ length: 150 })
  name: string;

  @Column({ length: 150, nullable: true })
  firstname: string;

  @Column({ length: 150, nullable: true })
  lastname: string;

  @Column({ nullable: true })
  age: number;

  @Column({ length: 100, nullable: true })
  nationality: string;

  @Column({ nullable: true, length: 500 })
  photo: string;

  @Column({ length: 50, nullable: true })
  position: string;

  @Column({ nullable: true })
  number: number;

  @Column({ length: 20, nullable: true })
  height: string;

  @Column({ length: 20, nullable: true })
  weight: string;

  @Column({ nullable: true })
  teamId: number;

  @ManyToOne(() => Team, { nullable: true, eager: false })
  @JoinColumn({ name: 'teamId' })
  team: Team;

  @Column({ type: 'jsonb', nullable: true })
  statistics: Record<string, unknown>;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}