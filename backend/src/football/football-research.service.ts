import { Injectable, Logger } from '@nestjs/common';
import { FootballApiService } from './football-api.service';
import { RedisService } from '../redis/redis.service';

const TTL = {
  FIXTURE: 60 * 5,        // 5 min — live data
  STANDINGS: 60 * 30,     // 30 min
  SQUAD: 60 * 60 * 6,     // 6 hours
  H2H: 60 * 60 * 12,      // 12 hours
  STATISTICS: 60 * 60,    // 1 hour
  PLAYER: 60 * 60 * 6,    // 6 hours
};

export interface MatchResearchBundle {
  fixture: Record<string, unknown>;
  statistics: Record<string, unknown>[];
  lineups: Record<string, unknown>[];
  events: Record<string, unknown>[];
  h2h: Record<string, unknown>[];
  homeStandings: Record<string, unknown> | null;
  awayStandings: Record<string, unknown> | null;
}

export interface TeamResearchBundle {
  team: Record<string, unknown>;
  squad: Record<string, unknown>[];
  recentFixtures: Record<string, unknown>[];
  standings: Record<string, unknown> | null;
  topScorers: Record<string, unknown>[];
}

@Injectable()
export class FootballResearchService {
  private readonly logger = new Logger(FootballResearchService.name);

  constructor(
    private readonly footballApi: FootballApiService,
    private readonly redis: RedisService,
  ) {}

  // ── Match Research ──────────────────────────────────────────────────────────

  async getMatchResearchBundle(
    fixtureApiId: number,
    leagueApiId: number,
    season: number,
    homeTeamApiId: number,
    awayTeamApiId: number,
  ): Promise<MatchResearchBundle> {
    const cacheKey = `research:match:${fixtureApiId}`;

    return this.redis.getOrSet<MatchResearchBundle>(
      cacheKey,
      async () => {
        const [fixtureRes, statsRes, lineupsRes, eventsRes, h2hRes] =
          await Promise.allSettled([
            this.footballApi.getFixtureById(fixtureApiId),
            this.footballApi.getFixtureStatistics(fixtureApiId),
            this.getLineups(fixtureApiId),
            this.getEvents(fixtureApiId),
            this.footballApi.getHeadToHead(homeTeamApiId, awayTeamApiId, 10),
          ]);

        const fixture =
          fixtureRes.status === 'fulfilled' ? fixtureRes.value : {};
        const statistics =
          statsRes.status === 'fulfilled'
            ? (statsRes.value?.response ?? [])
            : [];
        const lineups =
          lineupsRes.status === 'fulfilled' ? lineupsRes.value : [];
        const events =
          eventsRes.status === 'fulfilled' ? eventsRes.value : [];
        const h2h =
          h2hRes.status === 'fulfilled'
            ? (h2hRes.value?.response ?? [])
            : [];

        // Get standings for context
        let homeStandings: Record<string, unknown> | null = null;
        let awayStandings: Record<string, unknown> | null = null;

        try {
          const standingsRes = await this.footballApi.getStandings(
            leagueApiId,
            season,
          );
          const standings = standingsRes?.response?.[0]?.league?.standings?.[0];
          if (standings) {
            homeStandings =
              standings.find(
                (s: { team: { id: number } }) => s.team.id === homeTeamApiId,
              ) ?? null;
            awayStandings =
              standings.find(
                (s: { team: { id: number } }) => s.team.id === awayTeamApiId,
              ) ?? null;
          }
        } catch (err) {
          this.logger.warn(`Could not fetch standings: ${err}`);
        }

        return {
          fixture: fixture as Record<string, unknown>,
          statistics,
          lineups,
          events,
          h2h,
          homeStandings,
          awayStandings,
        };
      },
      TTL.FIXTURE,
    );
  }

  // ── Team Research ───────────────────────────────────────────────────────────

  async getTeamResearchBundle(
    teamApiId: number,
    leagueApiId: number,
    season: number,
  ): Promise<TeamResearchBundle> {
    const cacheKey = `research:team:${teamApiId}:${leagueApiId}:${season}`;

    return this.redis.getOrSet<TeamResearchBundle>(
      cacheKey,
      async () => {
        const [teamRes, squadRes, fixturesRes, standingsRes, scorersRes] =
          await Promise.allSettled([
            this.footballApi.getTeam(teamApiId),
            this.footballApi.getTeamSquad(teamApiId),
            this.footballApi.getFixtures({
              team: teamApiId,
              season,
              last: 10,
            }),
            this.footballApi.getStandings(leagueApiId, season),
            this.footballApi.getTopScorers(leagueApiId, season),
          ]);

        const team =
          teamRes.status === 'fulfilled' ? teamRes.value : {};

        const squad =
          squadRes.status === 'fulfilled'
            ? (squadRes.value?.response?.[0]?.players ?? [])
            : [];

        const recentFixtures =
          fixturesRes.status === 'fulfilled'
            ? (fixturesRes.value?.response ?? [])
            : [];

        let standings: Record<string, unknown> | null = null;
        if (standingsRes.status === 'fulfilled') {
          const allStandings =
            standingsRes.value?.response?.[0]?.league?.standings?.[0] ?? [];
          standings =
            allStandings.find(
              (s: { team: { id: number } }) => s.team.id === teamApiId,
            ) ?? null;
        }

        const topScorers =
          scorersRes.status === 'fulfilled'
            ? (scorersRes.value?.response ?? [])
            : [];

        return {
          team: team as Record<string, unknown>,
          squad,
          recentFixtures,
          standings,
          topScorers,
        };
      },
      TTL.SQUAD,
    );
  }

  // ── Player Research ─────────────────────────────────────────────────────────

  async getPlayerResearch(playerApiId: number, season: number) {
    const cacheKey = `research:player:${playerApiId}:${season}`;

    return this.redis.getOrSet(
      cacheKey,
      async () => {
        const data = await this.footballApi.getPlayer(playerApiId, season);
        return data;
      },
      TTL.PLAYER,
    );
  }

  // ── Live Matches ────────────────────────────────────────────────────────────

  async getLiveFixtures() {
    const cacheKey = 'research:live';
    return this.redis.getOrSet(
      cacheKey,
      async () => {
        const response = await this.footballApi.getFixtures({ status: 'live' });
        return response?.response ?? [];
      },
      60, // 1 minute cache for live data
    );
  }

  // ── League Standings ─────────────────────────────────────────────────────────

  async getStandings(leagueApiId: number, season: number) {
    const cacheKey = `research:standings:${leagueApiId}:${season}`;
    return this.redis.getOrSet(
      cacheKey,
      () => this.footballApi.getStandings(leagueApiId, season),
      TTL.STANDINGS,
    );
  }

  // ── Private helpers ──────────────────────────────────────────────────────────

  private async getLineups(
    fixtureApiId: number,
  ): Promise<Record<string, unknown>[]> {
    const cacheKey = `research:lineups:${fixtureApiId}`;
    return this.redis.getOrSet(
      cacheKey,
      async () => {
        const response = await this.footballApi.client
          ? (null as unknown as Record<string, unknown>[])
          : [];
        // Uses direct API endpoint for lineups
        const res = await (
          this.footballApi as FootballApiService & {
            client: { get: (url: string, opts: unknown) => Promise<{ data: unknown }> };
          }
        ).client.get('/fixtures/lineups', {
          params: { fixture: fixtureApiId },
        });
        return (res as { data: { response: Record<string, unknown>[] } })
          .data?.response ?? [];
      },
      TTL.STATISTICS,
    );
  }

  private async getEvents(
    fixtureApiId: number,
  ): Promise<Record<string, unknown>[]> {
    const cacheKey = `research:events:${fixtureApiId}`;
    return this.redis.getOrSet(
      cacheKey,
      async () => {
        const res = await (
          this.footballApi as FootballApiService & {
            client: { get: (url: string, opts: unknown) => Promise<{ data: unknown }> };
          }
        ).client.get('/fixtures/events', {
          params: { fixture: fixtureApiId },
        });
        return (res as { data: { response: Record<string, unknown>[] } })
          .data?.response ?? [];
      },
      TTL.STATISTICS,
    );
  }
}