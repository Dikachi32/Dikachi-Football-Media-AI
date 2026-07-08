import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Team } from './entities/team.entity';

@Injectable()
export class TeamsService {
  constructor(
    @InjectRepository(Team)
    private readonly teamRepo: Repository<Team>,
  ) {}

  async upsertFromApi(apiTeam: {
    id: number;
    name: string;
    code?: string;
    logo?: string;
    country?: string;
    founded?: number;
    stadium?: string;
    stadiumCapacity?: number;
  }): Promise<Team> {
    let team = await this.teamRepo.findOne({ where: { apiId: apiTeam.id } });

    if (!team) {
      team = this.teamRepo.create({
        apiId: apiTeam.id,
        name: apiTeam.name,
        shortName: apiTeam.code,
        logo: apiTeam.logo,
        country: apiTeam.country,
        founded: apiTeam.founded,
        stadium: apiTeam.stadium,
        stadiumCapacity: apiTeam.stadiumCapacity,
      });
    } else {
      team.name = apiTeam.name;
      team.logo = apiTeam.logo ?? team.logo;
      team.shortName = apiTeam.code ?? team.shortName;
    }

    return this.teamRepo.save(team);
  }

  async findAll(params: {
    competitionId?: number;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: Team[]; total: number }> {
    const { competitionId, search, page = 1, limit = 20 } = params;

    const qb = this.teamRepo.createQueryBuilder('team')
      .where('team.isActive = true');

    if (competitionId) {
      qb.andWhere('team.competitionId = :competitionId', { competitionId });
    }

    if (search) {
      qb.andWhere('team.name ILIKE :search', { search: `%${search}%` });
    }

    const [data, total] = await qb
      .orderBy('team.name', 'ASC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total };
  }

  async findById(id: number): Promise<Team> {
    const team = await this.teamRepo.findOne({
      where: { id },
      relations: ['competition'],
    });
    if (!team) throw new NotFoundException(`Team ${id} not found`);
    return team;
  }

  async findByApiId(apiId: number): Promise<Team | null> {
    return this.teamRepo.findOne({ where: { apiId } });
  }

  async search(query: string, limit = 10): Promise<Team[]> {
    return this.teamRepo.find({
      where: { name: Like(`%${query}%`), isActive: true },
      take: limit,
      order: { name: 'ASC' },
    });
  }
}