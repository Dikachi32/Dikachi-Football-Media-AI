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
import { Team } from '../../teams/entities/team.entity';

export enum MatchStatus {
  SCHEDULED = 'scheduled',
  LIVE = 'live',
  FINISHED = 'finished',
  POSTPONED = 'postponed',
  CANCELLED = 'cancelled',
  HALFTIME = 'halftime',
  EXTRA_TIME = 'extra_time',
  PENALTIES = 'penalties',
}

@Entity('matches')
export class Match {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true, unique: true })
  apiId: number;

  @Column({ nullable: true })
  competitionId: number;

  @ManyToOne(() => Competition, { nullable: true, eager: false })
  @JoinColumn({ name: 'competitionId' })
  competition: Competition;

  @Column({ nullable: true })
  homeTeamId: number;

  @ManyToOne(() => Team, { nullable: true, eager: false })
  @JoinColumn({ name: 'homeTeamId' })
  homeTeam: Team;

  @Column({ nullable: true })
  awayTeamId: number;

  @ManyToOne(() => Team, { nullable: true, eager: false })
  @JoinColumn({ name: 'awayTeamId' })
  awayTeam: Team;

  @Column({ nullable: true })
  homeScore: number;

  @Column({ nullable: true })
  awayScore: number;

  @Column({ nullable: true })
  homeScoreHT: number;

  @Column({ nullable: true })
  awayScoreHT: number;

  @Column({ type: 'timestamp', nullable: true })
  matchDate: Date;

  @Column({ length: 200, nullable: true })
  venue: string;

  @Column({ length: 100, nullable: true })
  referee: string;

  @Column({ length: 50, nullable: true })
  round: string;

  @Column({
    type: 'enum',
    enum: MatchStatus,
    default: MatchStatus.SCHEDULED,
  })
  status: MatchStatus;

  // Elapsed minutes for live matches
  @Column({ nullable: true })
  elapsed: number;

  // Full match statistics from API (cached JSON)
  @Column({ type: 'jsonb', nullable: true })
  statistics: Record<string, unknown>;

  // Lineup data from API (cached JSON)
  @Column({ type: 'jsonb', nullable: true })
  lineups: Record<string, unknown>;

  // Events (goals, cards, subs) from API
  @Column({ type: 'jsonb', nullable: true })
  events: Record<string, unknown>[];

  @Column({ nullable: true, type: 'timestamp' })
  lastSyncedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}