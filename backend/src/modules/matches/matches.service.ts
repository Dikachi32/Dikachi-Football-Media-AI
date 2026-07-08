import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual } from 'typeorm';
import { Match, MatchStatus } from './entities/match.entity';

@Injectable()
export class MatchesService {
  constructor(
    @InjectRepository(Match)
    private readonly matchRepo: Repository<Match>,
  ) {}

  async findAll(params: {
    competitionId?: number;
    teamId?: number;
    status?: MatchStatus;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: Match[]; total: number }> {
    const { competitionId, teamId, status, dateFrom, dateTo, page = 1, limit = 20 } = params;

    const qb = this.matchRepo
      .createQueryBuilder('match')
      .leftJoinAndSelect('match.competition', 'competition')
      .leftJoinAndSelect('match.homeTeam', 'homeTeam')
      .leftJoinAndSelect('match.awayTeam', 'awayTeam');

    if (competitionId) {
      qb.andWhere('match.competitionId = :competitionId', { competitionId });
    }

    if (teamId) {
      qb.andWhere(
        '(match.homeTeamId = :teamId OR match.awayTeamId = :teamId)',
        { teamId },
      );
    }

    if (status) {
      qb.andWhere('match.status = :status', { status });
    }

    if (dateFrom) {
      qb.andWhere('match.matchDate >= :dateFrom', { dateFrom: new Date(dateFrom) });
    }

    if (dateTo) {
      qb.andWhere('match.matchDate <= :dateTo', { dateTo: new Date(dateTo) });
    }

    const [data, total] = await qb
      .orderBy('match.matchDate', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total };
  }

  async findById(id: number): Promise<Match> {
    const match = await this.matchRepo.findOne({
      where: { id },
      relations: ['competition', 'homeTeam', 'awayTeam'],
    });
    if (!match) throw new NotFoundException(`Match ${id} not found`);
    return match;
  }

  async findByApiId(apiId: number): Promise<Match | null> {
    return this.matchRepo.findOne({
      where: { apiId },
      relations: ['competition', 'homeTeam', 'awayTeam'],
    });
  }

  async getTodaysMatches(): Promise<Match[]> {
    const today = new Date();
    const start = new Date(today.setHours(0, 0, 0, 0));
    const end = new Date(today.setHours(23, 59, 59, 999));

    return this.matchRepo.find({
      where: { matchDate: Between(start, end) },
      relations: ['competition', 'homeTeam', 'awayTeam'],
      order: { matchDate: 'ASC' },
    });
  }

  async getUpcomingMatches(days = 7): Promise<Match[]> {
    const from = new Date();
    const to = new Date();
    to.setDate(to.getDate() + days);

    return this.matchRepo.find({
      where: {
        matchDate: Between(from, to),
        status: MatchStatus.SCHEDULED,
      },
      relations: ['competition', 'homeTeam', 'awayTeam'],
      order: { matchDate: 'ASC' },
      take: 20,
    });
  }

  async getLiveMatches(): Promise<Match[]> {
    return this.matchRepo.find({
      where: [
        { status: MatchStatus.LIVE },
        { status: MatchStatus.HALFTIME },
        { status: MatchStatus.EXTRA_TIME },
        { status: MatchStatus.PENALTIES },
      ],
      relations: ['competition', 'homeTeam', 'awayTeam'],
      order: { matchDate: 'ASC' },
    });
  }

  async save(match: Partial<Match>): Promise<Match> {
    return this.matchRepo.save(match);
  }

  async upsertFromApi(apiMatch: {
    fixture: {
      id: number;
      date: string;
      venue?: { name?: string };
      referee?: string;
      status: { short: string; elapsed?: number };
    };
    league: { id: number; round?: string };
    teams: {
      home: { id: number; name: string; logo?: string };
      away: { id: number; name: string; logo?: string };
    };
    goals: { home?: number; away?: number };
    score?: {
      halftime?: { home?: number; away?: number };
    };
    homeTeamId?: number;
    awayTeamId?: number;
    competitionId?: number;
  }): Promise<Match> {
    let match = await this.matchRepo.findOne({
      where: { apiId: apiMatch.fixture.id },
    });

    const statusMap: Record<string, MatchStatus> = {
      NS: MatchStatus.SCHEDULED,
      '1H': MatchStatus.LIVE,
      HT: MatchStatus.HALFTIME,
      '2H': MatchStatus.LIVE,
      ET: MatchStatus.EXTRA_TIME,
      P: MatchStatus.PENALTIES,
      FT: MatchStatus.FINISHED,
      AET: MatchStatus.FINISHED,
      PEN: MatchStatus.FINISHED,
      PST: MatchStatus.POSTPONED,
      CANC: MatchStatus.CANCELLED,
    };

    const status = statusMap[apiMatch.fixture.status.short] ?? MatchStatus.SCHEDULED;

    if (!match) {
      match = this.matchRepo.create({
        apiId: apiMatch.fixture.id,
        competitionId: apiMatch.competitionId,
        homeTeamId: apiMatch.homeTeamId,
        awayTeamId: apiMatch.awayTeamId,
        matchDate: new Date(apiMatch.fixture.date),
        venue: apiMatch.fixture.venue?.name,
        referee: apiMatch.fixture.referee,
        round: apiMatch.league.round,
        status,
        homeScore: apiMatch.goals.home ?? undefined,
        awayScore: apiMatch.goals.away ?? undefined,
        homeScoreHT: apiMatch.score?.halftime?.home ?? undefined,
        awayScoreHT: apiMatch.score?.halftime?.away ?? undefined,
        elapsed: apiMatch.fixture.status.elapsed,
        lastSyncedAt: new Date(),
      });
    } else {
      match.status = status;
      match.homeScore = apiMatch.goals.home ?? match.homeScore;
      match.awayScore = apiMatch.goals.away ?? match.awayScore;
      match.elapsed = apiMatch.fixture.status.elapsed ?? match.elapsed;
      match.referee = apiMatch.fixture.referee ?? match.referee;
      match.lastSyncedAt = new Date();
    }

    return this.matchRepo.save(match);
  }
}