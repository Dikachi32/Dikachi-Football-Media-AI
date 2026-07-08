export interface FootballApiConfig {
  apiKey: string;
  baseUrl: string;
}

export const getFootballApiConfig = (): FootballApiConfig => ({
  apiKey: process.env.API_FOOTBALL_KEY || '',
  baseUrl:
    process.env.API_FOOTBALL_BASE_URL || 'https://v3.football.api-sports.io',
});
