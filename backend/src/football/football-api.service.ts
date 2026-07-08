import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class FootballApiService {
  // Exposed for FootballResearchService lineups/events calls
  readonly client: AxiosInstance;
  private readonly logger = new Logger(FootballApiService.name);

  constructor(private readonly configService: ConfigService) {
    this.client = axios.create({
      baseURL: this.configService.get<string>(
        'API_FOOTBALL_BASE_URL',
        'https://v3.football.api-sports.io',
      ),
      headers: {
        'x-apisports-key': this.configService.get<string>('API_FOOTBALL_KEY'),
      },
      timeout: 10000,
    });
  }

  async getFixtures(params: {
    league?: number;
    season?: number;
    date?: string;
    team?: number;
    status?: string;
    from?: string;
    to?: string;
    last?: number;
  }) {
    const response = await this.client.get('/fixtures', { params });
    return response.data;
  }

  async getFixtureById(id: number) {
    const response = await this.client.get('/fixtures', { params: { id } });
    return response.data?.response?.[0] ?? null;
  }

  async getStandings(leagueId: number, season: number) {
    const response = await this.client.get('/standings', {
      params: { league: leagueId, season },
    });
    return response.data;
  }

  async getTeam(teamId: number) {
    const response = await this.client.get('/teams', { params: { id: teamId } });
    return response.data?.response?.[0] ?? null;
  }

  async getTeamSquad(teamId: number) {
    const response = await this.client.get('/players/squads', {
      params: { team: teamId },
    });
    return response.data;
  }

  async getPlayer(playerId: number, season: number) {
    const response = await this.client.get('/players', {
      params: { id: playerId, season },
    });
    return response.data?.response?.[0] ?? null;
  }

  async getLeagues(params?: { country?: string; season?: number; type?: string }) {
    const response = await this.client.get('/leagues', { params });
    return response.data;
  }

  async getFixtureStatistics(fixtureId: number) {
    const response = await this.client.get('/fixtures/statistics', {
      params: { fixture: fixtureId },
    });
    return response.data;
  }

  async getHeadToHead(team1: number, team2: number, last = 10) {
    const response = await this.client.get('/fixtures/headtohead', {
      params: { h2h: `${team1}-${team2}`, last },
    });
    return response.data;
  }

  async getTopScorers(leagueId: number, season: number) {
    const response = await this.client.get('/players/topscorers', {
      params: { league: leagueId, season },
    });
    return response.data;
  }
}