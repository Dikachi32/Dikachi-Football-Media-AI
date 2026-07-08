import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

export enum CompetitionType {
  LEAGUE = 'league',
  CUP = 'cup',
  INTERNATIONAL = 'international',
}

@Entity('competitions')
export class Competition {
  @PrimaryGeneratedColumn()
  id: number;

  // API-Football league ID (null for manually seeded)
  @Column({ nullable: true })
  apiId: number;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 100, nullable: true })
  country: string;

  @Column({ length: 10, nullable: true })
  flag: string;

  @Column({ nullable: true, length: 500 })
  logo: string;

  @Column({
    type: 'enum',
    enum: CompetitionType,
    default: CompetitionType.LEAGUE,
  })
  type: CompetitionType;

  @Column({ length: 10, nullable: true })
  season: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 0 })
  sortOrder: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}