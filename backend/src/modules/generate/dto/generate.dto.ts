import {
  IsString,
  IsOptional,
  IsNumber,
  IsEnum,
  IsBoolean,
  IsArray,
  MaxLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum ScriptType {
  TIKTOK_SCRIPT    = 'tiktok_script',
  YOUTUBE_SCRIPT   = 'youtube_script',
  FACEBOOK_POST    = 'facebook_post',
  INSTAGRAM_CAPTION = 'instagram_caption',
  X_POST           = 'x_post',
  BLOG_ARTICLE     = 'blog_article',
  MATCH_PREVIEW    = 'match_preview',
  MATCH_REVIEW     = 'match_review',
  PLAYER_SPOTLIGHT = 'player_spotlight',
  TACTICAL_ANALYSIS = 'tactical_analysis',
  TRANSFER_NEWS    = 'transfer_news',
  TOP_10_LIST      = 'top_10_list',
}

export enum PosterTemplate {
  MATCH_POSTER   = 'match_poster',
  PLAYER_POSTER  = 'player_poster',
  WALLPAPER      = 'wallpaper',
  PLAYER_CARD    = 'player_card',
  LINEUP         = 'lineup',
  RESULT_GRAPHIC = 'result_graphic',
  PLAYER_MOTM    = 'player_motm',
  THUMBNAIL      = 'thumbnail',
}

export enum VoiceType {
  MALE   = 'male',
  FEMALE = 'female',
}

export enum VoiceAccent {
  BRITISH  = 'british',
  AMERICAN = 'american',
  AFRICAN  = 'african',
}

export enum VideoLength {
  THIRTY_SEC = '30s',
  SIXTY_SEC  = '60s',
  THREE_MIN  = '3min',
  FIVE_MIN   = '5min',
  TEN_MIN    = '10min',
}

export enum VideoFormat {
  TIKTOK    = 'tiktok',
  INSTAGRAM = 'instagram',
  FACEBOOK  = 'facebook',
  YOUTUBE   = 'youtube',
}

// ── Script ────────────────────────────────────────────────────────────────────

export class GenerateScriptDto {
  @IsEnum(ScriptType)
  scriptType: ScriptType;

  @IsOptional()
  @IsNumber()
  matchId?: number;

  @IsOptional()
  @IsNumber()
  teamId?: number;

  @IsOptional()
  @IsNumber()
  playerId?: number;

  @IsOptional()
  @IsNumber()
  competitionId?: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  additionalContext?: string;
}

// ── Poster ────────────────────────────────────────────────────────────────────

export class GeneratePosterDto {
  @IsEnum(PosterTemplate)
  template: PosterTemplate;

  @IsOptional()
  @IsNumber()
  matchId?: number;

  @IsOptional()
  @IsNumber()
  teamId?: number;

  @IsOptional()
  @IsNumber()
  playerId?: number;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  customText?: string;

  @IsOptional()
  @IsString()
  style?: string;
}

// ── Voice ─────────────────────────────────────────────────────────────────────

export class GenerateVoiceDto {
  @IsString()
  @MaxLength(5000)
  text: string;

  @IsEnum(VoiceType)
  voiceType: VoiceType;

  @IsEnum(VoiceAccent)
  accent: VoiceAccent;

  @IsEnum(['mp3', 'wav'])
  format: 'mp3' | 'wav';

  @IsOptional()
  @IsNumber()
  matchId?: number;
}

// ── Video ─────────────────────────────────────────────────────────────────────

export class GenerateVideoDto {
  @IsEnum(VideoLength)
  length: VideoLength;

  @IsEnum(VideoFormat)
  format: VideoFormat;

  @IsOptional()
  @IsNumber()
  matchId?: number;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  script?: string;
}

// ── Media Pack ────────────────────────────────────────────────────────────────

export class GenerateMediaPackDto {
  @IsNumber()
  matchId: number;

  @IsArray()
  @IsEnum(ScriptType, { each: true })
  scriptTypes: ScriptType[];

  @IsBoolean()
  includePoster: boolean;

  @IsBoolean()
  includeVoiceover: boolean;

  @IsBoolean()
  includeVideo: boolean;
}

// ── Analysis ──────────────────────────────────────────────────────────────────

export class GenerateAnalysisDto {
  @IsNumber()
  matchId: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  focusArea?: string;
}