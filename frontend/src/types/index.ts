// ─── User & Auth ────────────────────────────────────────────────────────────

export type UserRole = 'user' | 'pro' | 'agency' | 'admin';

export type PlanType = 'free' | 'creator' | 'pro' | 'agency';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  plan: PlanType;
  credits: number;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

// ─── Competition ─────────────────────────────────────────────────────────────

export interface Competition {
  id: number;
  name: string;
  country: string;
  type: 'league' | 'cup' | 'international';
  season: string;
  logo?: string;
}

// ─── Team ─────────────────────────────────────────────────────────────────────

export interface Team {
  id: number;
  name: string;
  shortName?: string;
  logo?: string;
  country: string;
  competitionId?: number;
  competition?: Competition;
  founded?: number;
  stadium?: string;
}

// ─── Player ───────────────────────────────────────────────────────────────────

export interface Player {
  id: number;
  name: string;
  position: string;
  age?: number;
  nationality?: string;
  photo?: string;
  teamId?: number;
  team?: Team;
  number?: number;
  statistics?: PlayerStatistics;
}

export interface PlayerStatistics {
  goals?: number;
  assists?: number;
  appearances?: number;
  rating?: number;
  yellowCards?: number;
  redCards?: number;
}

// ─── Match ─────────────────────────────────────────────────────────────────────

export type MatchStatus = 'scheduled' | 'live' | 'finished' | 'postponed' | 'cancelled';

export interface Match {
  id: number;
  competitionId: number;
  competition?: Competition;
  homeTeam: Team;
  awayTeam: Team;
  homeScore?: number;
  awayScore?: number;
  date: string;
  venue?: string;
  status: MatchStatus;
  round?: string;
  referee?: string;
}

// ─── Generated Assets ─────────────────────────────────────────────────────────

export type AssetType =
  | 'script'
  | 'poster'
  | 'thumbnail'
  | 'voiceover'
  | 'video'
  | 'social_post'
  | 'analysis'
  | 'media_pack'
  | 'report';

export interface GeneratedAsset {
  id: string;
  userId: string;
  type: AssetType;
  title: string;
  fileUrl?: string;
  content?: string;
  metadata?: Record<string, unknown>;
  creditsCost: number;
  createdAt: string;
}

// ─── Credits ──────────────────────────────────────────────────────────────────

export type CreditTransactionType = 'purchase' | 'consume' | 'refund' | 'bonus';

export interface CreditTransaction {
  id: string;
  userId: string;
  amount: number;
  transactionType: CreditTransactionType;
  description: string;
  createdAt: string;
}

// ─── Subscription ─────────────────────────────────────────────────────────────

export type SubscriptionStatus = 'active' | 'cancelled' | 'past_due' | 'trialing';

export interface Subscription {
  id: string;
  userId: string;
  plan: PlanType;
  status: SubscriptionStatus;
  renewalDate: string;
  stripeSubscriptionId?: string;
}

// ─── Analytics ────────────────────────────────────────────────────────────────

export interface AnalyticsSummary {
  creditsUsed: number;
  assetsGenerated: number;
  videosGenerated: number;
  imagesGenerated: number;
  voiceoversGenerated: number;
  scriptsGenerated: number;
}

// ─── Generation ───────────────────────────────────────────────────────────────

export type ContentType =
  | 'tiktok_script'
  | 'youtube_script'
  | 'facebook_post'
  | 'instagram_caption'
  | 'blog_article'
  | 'match_preview'
  | 'match_review'
  | 'x_post';

export type PosterTemplate =
  | 'match_poster'
  | 'player_poster'
  | 'wallpaper'
  | 'player_card'
  | 'lineup'
  | 'result_graphic'
  | 'player_of_match';

export type VideoLength = '30s' | '60s' | '3min' | '5min' | '10min';

export type VideoFormat = 'tiktok' | 'instagram' | 'facebook' | 'youtube';

export type VoiceType = 'male' | 'female';

export type VoiceAccent = 'british' | 'american' | 'african';

export interface GenerateScriptPayload {
  matchId?: number;
  teamId?: number;
  playerId?: number;
  contentType: ContentType;
  additionalContext?: string;
}

export interface GeneratePosterPayload {
  matchId?: number;
  playerId?: number;
  template: PosterTemplate;
  customText?: string;
}

export interface GenerateVoicePayload {
  text: string;
  voiceType: VoiceType;
  accent: VoiceAccent;
  format: 'mp3' | 'wav';
}

export interface GenerateVideoPayload {
  matchId?: number;
  script?: string;
  length: VideoLength;
  format: VideoFormat;
}

export interface GenerateMediaPackPayload {
  matchId: number;
  contentTypes: ContentType[];
  includePoster: boolean;
  includeVoiceover: boolean;
  includeVideo: boolean;
}

// ─── API Response ─────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
}

// ─── Plan Config ──────────────────────────────────────────────────────────────

export interface PlanConfig {
  name: string;
  type: PlanType;
  price: number;
  credits: number;
  features: string[];
  highlighted?: boolean;
}

// ─── Subscription (updated) ────────────────────────────────────────────────────

export interface Subscription {
  id: string;
  userId: string;
  plan: PlanType;
  status: 'active' | 'cancelled' | 'past_due' | 'trialing' | 'incomplete';
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  renewalDate?: string;
  currentPeriodStart?: string;
  cancelAtPeriodEnd?: boolean;
}