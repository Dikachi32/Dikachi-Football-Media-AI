import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Match } from '../../matches/entities/match.entity';

export enum AssetType {
  SCRIPT       = 'script',
  POSTER       = 'poster',
  THUMBNAIL    = 'thumbnail',
  VOICEOVER    = 'voiceover',
  VIDEO        = 'video',
  SOCIAL_POST  = 'social_post',
  ANALYSIS     = 'analysis',
  MEDIA_PACK   = 'media_pack',
  REPORT       = 'report',
  WALLPAPER    = 'wallpaper',
  LINEUP       = 'lineup',
  PLAYER_MOTM  = 'player_motm',
  RESULT_CARD  = 'result_card',
}

@Entity('generated_assets')
export class GeneratedAsset {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ nullable: true })
  matchId: number;

  @ManyToOne(() => Match, { nullable: true })
  @JoinColumn({ name: 'matchId' })
  match: Match;

  @Column({
    type: 'enum',
    enum: AssetType,
  })
  type: AssetType;

  @Column({ length: 300 })
  title: string;

  // For text-based assets (scripts, analysis, social posts)
  @Column({ type: 'text', nullable: true })
  content: string;

  // For file-based assets (posters, videos, voice)
  @Column({ nullable: true, length: 1000 })
  fileUrl: string;

  // Metadata — platform, format, voice type, etc.
  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, unknown>;

  @Column({ default: 0 })
  creditsCost: number;

  @Column({ default: 0 })
  downloadCount: number;

  @CreateDateColumn()
  createdAt: Date;
}