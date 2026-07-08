import { Injectable, Logger } from '@nestjs/common';
import { FootballApiService } from '../../football/football-api.service';
import { MatchesService } from './matches.service';
import { TeamsService } from '../teams/teams.service';
import { CompetitionsService } from '../competitions/competitions.service';

@Injectable()
export class MatchSyncService {
  private readonly logger = new Logger(MatchSyncService.name);

  constructor(
    private readonly footballApi: FootballApiService,
    private readonly matchesService: MatchesService,
    private readonly teamsService: TeamsService,
    private readonly competitionsService: CompetitionsService,
  ) {}

  async syncFixturesForCompetition(
    competitionApiId: number,
    season: number,
  ): Promise<number> {
    this.logger.log(`Syncing fixtures for competition ${competitionApiId}, season ${season}`);

    const competition = await this.competitionsService.findByApiId(competitionApiId);
    if (!competition) {
      this.logger.warn(`Competition apiId ${competitionApiId} not found in DB`);
      return 0;
    }

    const response = await this.footballApi.getFixtures({
      league: competitionApiId,
      season,
    });

    if (!response?.response?.length) return 0;

    let synced = 0;

    for (const fixtureData of response.response) {
      try {
        // Upsert teams
        const homeTeam = await this.teamsService.upsertFromApi({
          id: fixtureData.teams.home.id,
          name: fixtureData.teams.home.name,
          logo: fixtureData.teams.home.logo,
        });

        const awayTeam = await this.teamsService.upsertFromApi({
          id: fixtureData.teams.away.id,
          name: fixtureData.teams.away.name,
          logo: fixtureData.teams.away.logo,
        });

        // Upsert match
        await this.matchesService.upsertFromApi({
          ...fixtureData,
          homeTeamId: homeTeam.id,
          awayTeamId: awayTeam.id,
          competitionId: competition.id,
        });

        synced++;
      } catch (err) {
        this.logger.error(
          `Failed to sync fixture ${fixtureData.fixture?.id}`,
          err,
        );
      }
    }

    this.logger.log(`Synced ${synced} fixtures for competition ${competitionApiId}`);
    return synced;
  }

  async syncTodaysFixtures(): Promise<number> {
    const today = new Date().toISOString().split('T')[0];
    this.logger.log(`Syncing today's fixtures: ${today}`);

    const response = await this.footballApi.getFixtures({ date: today });
    if (!response?.response?.length) return 0;

    let synced = 0;

    for (const fixtureData of response.response) {
      try {
        const competition = await this.competitionsService.findByApiId(
          fixtureData.league.id,
        );

        const homeTeam = await this.teamsService.upsertFromApi({
          id: fixtureData.teams.home.id,
          name: fixtureData.teams.home.name,
          logo: fixtureData.teams.home.logo,
        });

        const awayTeam = await this.teamsService.upsertFromApi({
          id: fixtureData.teams.away.id,
          name: fixtureData.teams.away.name,
          logo: fixtureData.teams.away.logo,
        });

        await this.matchesService.upsertFromApi({
          ...fixtureData,
          homeTeamId: homeTeam.id,
          awayTeamId: awayTeam.id,
          competitionId: competition?.id,
        });

        synced++;
      } catch (err) {
        this.logger.error(
          `Failed to sync fixture ${fixtureData.fixture?.id}`,
          err,
        );
      }
    }

    return synced;
  }

  async syncMatchDetails(matchApiId: number): Promise<void> {
    const fixtureData = await this.footballApi.getFixtureById(matchApiId);
    if (!fixtureData) return;

    const match = await this.matchesService.findByApiId(matchApiId);
    if (!match) return;

    // Sync statistics
    const statsResponse = await this.footballApi.getFixtureStatistics(matchApiId);
    if (statsResponse?.response) {
      match.statistics = statsResponse.response;
    }

    match.lastSyncedAt = new Date();
    await this.matchesService.save(match);
  }
}