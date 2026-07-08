import type { PlanConfig } from '@/types';

export const CREDIT_COSTS = {
  script: 1,
  poster: 5,
  thumbnail: 3,
  voiceover: 10,
  video: 25,
  media_pack: 50,
  analysis: 2,
  social_post: 1,
} as const;

export const PLAN_CONFIGS: PlanConfig[] = [
  {
    name: 'Free',
    type: 'free',
    price: 0,
    credits: 50,
    features: [
      '50 credits/month',
      'Basic match research',
      '5 script generations',
      'Community support',
    ],
  },
  {
    name: 'Creator',
    type: 'creator',
    price: 19,
    credits: 500,
    features: [
      '500 credits/month',
      'Full research access',
      'Poster generation',
      'Script generation',
      'Download center',
      'Email support',
    ],
  },
  {
    name: 'Pro',
    type: 'pro',
    price: 49,
    credits: 2000,
    highlighted: true,
    features: [
      '2,000 credits/month',
      'Everything in Creator',
      'Video generation',
      'Voiceover generation',
      'Bulk generation',
      'Media pack exports',
      'Priority support',
    ],
  },
  {
    name: 'Agency',
    type: 'agency',
    price: 149,
    credits: 10000,
    features: [
      '10,000 credits/month',
      'Everything in Pro',
      'Team accounts (5 seats)',
      'White label exports',
      'API access',
      'Dedicated support',
      'Custom branding',
    ],
  },
];

export const COMPETITIONS = [
  { id: 1, name: 'Premier League', country: 'England', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
  { id: 2, name: 'La Liga', country: 'Spain', flag: '🇪🇸' },
  { id: 3, name: 'Bundesliga', country: 'Germany', flag: '🇩🇪' },
  { id: 4, name: 'Serie A', country: 'Italy', flag: '🇮🇹' },
  { id: 5, name: 'Ligue 1', country: 'France', flag: '🇫🇷' },
  { id: 6, name: 'Champions League', country: 'Europe', flag: '🏆' },
  { id: 7, name: 'AFCON', country: 'Africa', flag: '🌍' },
  { id: 8, name: 'FIFA World Cup', country: 'International', flag: '🌐' },
  { id: 9, name: 'UEFA Euro', country: 'Europe', flag: '🇪🇺' },
  { id: 10, name: 'Copa America', country: 'South America', flag: '🌎' },
  { id: 11, name: 'MLS', country: 'USA', flag: '🇺🇸' },
  { id: 12, name: 'Saudi Pro League', country: 'Saudi Arabia', flag: '🇸🇦' },
] as const;

export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    FORGOT_PASSWORD: '/auth/forgot-password',
  },
  RESEARCH: '/research',
  COMPETITIONS: '/competitions',
  MATCHES: '/matches',
  MATCH_DETAIL: (id: number | string) => `/matches/${id}`,
  TEAMS: '/teams',
  TEAM_DETAIL: (id: number | string) => `/teams/${id}`,
  PLAYERS: '/players',
  PLAYER_DETAIL: (id: number | string) => `/players/${id}`,
  STUDIOS: {
  CONTENT:    '/studios/content',
  POSTER:     '/studios/poster',
  VIDEO:      '/studios/video',
  VOICE:      '/studios/voice',
  MEDIA_PACK: '/studios/media-pack',
  PUBLISHING: '/studios/publishing', 
},
  DOWNLOADS: '/downloads',
  ANALYTICS: '/analytics',
  BILLING: '/billing',
  SETTINGS: '/settings',
  ADMIN: '/admin',
} as const;