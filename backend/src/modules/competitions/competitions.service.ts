import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Competition, CompetitionType } from './entities/competition.entity';

const SEEDED_COMPETITIONS = [
  { apiId: 39,  name: 'Premier League',      country: 'England',       flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', type: CompetitionType.LEAGUE,        season: '2024', sortOrder: 1  },
  { apiId: 140, name: 'La Liga',              country: 'Spain',         flag: '🇪🇸', type: CompetitionType.LEAGUE,        season: '2024', sortOrder: 2  },
  { apiId: 78,  name: 'Bundesliga',           country: 'Germany',       flag: '🇩🇪', type: CompetitionType.LEAGUE,        season: '2024', sortOrder: 3  },
  { apiId: 135, name: 'Serie A',              country: 'Italy',         flag: '🇮🇹', type: CompetitionType.LEAGUE,        season: '2024', sortOrder: 4  },
  { apiId: 61,  name: 'Ligue 1',              country: 'France',        flag: '🇫🇷', type: CompetitionType.LEAGUE,        season: '2024', sortOrder: 5  },
  { apiId: 2,   name: 'Champions League',     country: 'Europe',        flag: '🏆', type: CompetitionType.CUP,           season: '2024', sortOrder: 6  },
  { apiId: 3,   name: 'Europa League',        country: 'Europe',        flag: '🌍', type: CompetitionType.CUP,           season: '2024', sortOrder: 7  },
  { apiId: 848, name: 'Conference League',    country: 'Europe',        flag: '⭐', type: CompetitionType.CUP,           season: '2024', sortOrder: 8  },
  { apiId: 1,   name: 'FIFA World Cup',       country: 'International', flag: '🌐', type: CompetitionType.INTERNATIONAL, season: '2026', sortOrder: 9  },
  { apiId: 4,   name: 'UEFA Euro',            country: 'Europe',        flag: '🇪🇺', type: CompetitionType.INTERNATIONAL, season: '2024', sortOrder: 10 },
  { apiId: 13,  name: 'AFCON',                country: 'Africa',        flag: '🌍', type: CompetitionType.INTERNATIONAL, season: '2025', sortOrder: 11 },
  { apiId: 9,   name: 'Copa America',         country: 'South America', flag: '🌎', type: CompetitionType.INTERNATIONAL, season: '2024', sortOrder: 12 },
  { apiId: 253, name: 'MLS',                  country: 'USA',           flag: '🇺🇸', type: CompetitionType.LEAGUE,        season: '2024', sortOrder: 13 },
  { apiId: 307, name: 'Saudi Pro League',     country: 'Saudi Arabia',  flag: '🇸🇦', type: CompetitionType.LEAGUE,        season: '2024', sortOrder: 14 },
];

@Injectable()
export class CompetitionsService {
  constructor(
    @InjectRepository(Competition)
    private readonly competitionRepo: Repository<Competition>,
  ) {}

  async seedCompetitions(): Promise<void> {
    for (const data of SEEDED_COMPETITIONS) {
      const existing = await this.competitionRepo.findOne({
        where: { apiId: data.apiId },
      });
      if (!existing) {
        await this.competitionRepo.save(this.competitionRepo.create(data));
      }
    }
  }

  async findAll(): Promise<Competition[]> {
    return this.competitionRepo.find({
      where: { isActive: true },
      order: { sortOrder: 'ASC' },
    });
  }

  async findById(id: number): Promise<Competition> {
    const competition = await this.competitionRepo.findOne({ where: { id } });
    if (!competition) throw new NotFoundException(`Competition ${id} not found`);
    return competition;
  }

  async findByApiId(apiId: number): Promise<Competition | null> {
    return this.competitionRepo.findOne({ where: { apiId } });
  }
}