import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Player } from './entities/player.entity';

@Injectable()
export class PlayersService {
  constructor(
    @InjectRepository(Player)
    private readonly playerRepo: Repository<Player>,
  ) {}

  async upsertFromApi(apiPlayer: {
    id: number;
    name: string;
    firstname?: string;
    lastname?: string;
    age?: number;
    nationality?: string;
    photo?: string;
    height?: string;
    weight?: string;
  }, teamId?: number): Promise<Player> {
    let player = await this.playerRepo.findOne({
      where: { apiId: apiPlayer.id },
    });

    if (!player) {
      player = this.playerRepo.create({
        apiId: apiPlayer.id,
        name: apiPlayer.name,
        firstname: apiPlayer.firstname,
        lastname: apiPlayer.lastname,
        age: apiPlayer.age,
        nationality: apiPlayer.nationality,
        photo: apiPlayer.photo,
        height: apiPlayer.height,
        weight: apiPlayer.weight,
        teamId,
      });
    } else {
      player.name = apiPlayer.name;
      player.photo = apiPlayer.photo ?? player.photo;
      player.age = apiPlayer.age ?? player.age;
      if (teamId) player.teamId = teamId;
    }

    return this.playerRepo.save(player);
  }

  async findAll(params: {
    teamId?: number;
    position?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: Player[]; total: number }> {
    const { teamId, position, search, page = 1, limit = 20 } = params;

    const qb = this.playerRepo.createQueryBuilder('player')
      .leftJoinAndSelect('player.team', 'team')
      .where('player.isActive = true');

    if (teamId) qb.andWhere('player.teamId = :teamId', { teamId });
    if (position) qb.andWhere('player.position = :position', { position });
    if (search) qb.andWhere('player.name ILIKE :search', { search: `%${search}%` });

    const [data, total] = await qb
      .orderBy('player.name', 'ASC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total };
  }

  async findById(id: number): Promise<Player> {
    const player = await this.playerRepo.findOne({
      where: { id },
      relations: ['team', 'team.competition'],
    });
    if (!player) throw new NotFoundException(`Player ${id} not found`);
    return player;
  }

  async search(query: string, limit = 10): Promise<Player[]> {
    return this.playerRepo.find({
      where: { name: Like(`%${query}%`), isActive: true },
      relations: ['team'],
      take: limit,
      order: { name: 'ASC' },
    });
  }
}