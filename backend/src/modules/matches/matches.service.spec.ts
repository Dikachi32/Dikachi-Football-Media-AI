import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { MatchesService } from './matches.service';
import { Match, MatchStatus } from './entities/match.entity';

describe('MatchesService', () => {
  let service: MatchesService;
  let repo: {
    findOne:            jest.Mock;
    find:               jest.Mock;
    save:               jest.Mock;
    create:             jest.Mock;
    createQueryBuilder: jest.Mock;
  };

  beforeEach(async () => {
    repo = {
      findOne:            jest.fn(),
      find:               jest.fn(),
      save:               jest.fn((entity: unknown) =>
        Promise.resolve({ id: 1, ...(entity as object) }),
      ),
      create:             jest.fn((entity: unknown) => entity),
      createQueryBuilder: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MatchesService,
        { provide: getRepositoryToken(Match), useValue: repo },
      ],
    }).compile();

    service = module.get(MatchesService);
  });

  describe('findById', () => {
    it('should return a match when found', async () => {
      const mockMatch = { id: 1, status: MatchStatus.SCHEDULED };
      repo.findOne.mockResolvedValue(mockMatch);

      const result = await service.findById(1);

      expect(result).toEqual(mockMatch);
      expect(repo.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['competition', 'homeTeam', 'awayTeam'],
      });
    });

    it('should throw NotFoundException when match does not exist', async () => {
      repo.findOne.mockResolvedValue(null);
      await expect(service.findById(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('upsertFromApi', () => {
    const baseApiMatch = {
      fixture: {
        id: 12345,
        date: '2026-06-20T18:00:00Z',
        status: { short: 'NS' as const },
      },
      league: { id: 39, round: 'Matchday 1' },
      teams: {
        home: { id: 1, name: 'Arsenal' },
        away: { id: 2, name: 'Chelsea' },
      },
      goals:  { home: undefined, away: undefined },
      homeTeamId:    1,
      awayTeamId:    2,
      competitionId: 1,
    };

    it('should create a new match when one does not exist', async () => {
      repo.findOne.mockResolvedValue(null);

      await service.upsertFromApi(baseApiMatch);

      expect(repo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          apiId:  12345,
          status: MatchStatus.SCHEDULED,
          homeTeamId: 1,
          awayTeamId: 2,
        }),
      );
      expect(repo.save).toHaveBeenCalled();
    });

    it('should update status to LIVE when fixture status is 1H', async () => {
      const existingMatch = {
        id: 1,
        apiId: 12345,
        status: MatchStatus.SCHEDULED,
        homeScore: undefined,
        awayScore: undefined,
      };
      repo.findOne.mockResolvedValue(existingMatch);

      await service.upsertFromApi({
        ...baseApiMatch,
        fixture: {
          ...baseApiMatch.fixture,
          status: { short: '1H' as const, elapsed: 23 },
        },
        goals: { home: 1, away: 0 },
      });

      expect(repo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          status:    MatchStatus.LIVE,
          homeScore: 1,
          awayScore: 0,
          elapsed:   23,
        }),
      );
    });

    it('should map finished status (FT) correctly', async () => {
      repo.findOne.mockResolvedValue(null);

      await service.upsertFromApi({
        ...baseApiMatch,
        fixture: {
          ...baseApiMatch.fixture,
          status: { short: 'FT' as const },
        },
        goals: { home: 2, away: 1 },
      });

      expect(repo.create).toHaveBeenCalledWith(
        expect.objectContaining({ status: MatchStatus.FINISHED }),
      );
    });
  });
});