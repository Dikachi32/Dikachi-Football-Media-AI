import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  GeneratedAsset,
  AssetType,
} from './entities/generated-asset.entity';

@Injectable()
export class AssetsService {
  constructor(
    @InjectRepository(GeneratedAsset)
    private readonly assetRepo: Repository<GeneratedAsset>,
  ) {}

  async create(data: {
    userId: string;
    matchId?: number;
    type: AssetType;
    title: string;
    content?: string;
    fileUrl?: string;
    metadata?: Record<string, unknown>;
    creditsCost: number;
  }): Promise<GeneratedAsset> {
    const asset = this.assetRepo.create(data);
    return this.assetRepo.save(asset);
  }

  async findAllByUser(
    userId: string,
    params: {
      type?: AssetType;
      page?: number;
      limit?: number;
    },
  ): Promise<{ data: GeneratedAsset[]; total: number }> {
    const { type, page = 1, limit = 20 } = params;

    const qb = this.assetRepo
      .createQueryBuilder('asset')
      .leftJoinAndSelect('asset.match', 'match')
      .leftJoinAndSelect('match.homeTeam', 'homeTeam')
      .leftJoinAndSelect('match.awayTeam', 'awayTeam')
      .where('asset.userId = :userId', { userId });

    if (type) qb.andWhere('asset.type = :type', { type });

    const [data, total] = await qb
      .orderBy('asset.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total };
  }

  async findById(id: string, userId: string): Promise<GeneratedAsset> {
    const asset = await this.assetRepo.findOne({
      where: { id, userId },
      relations: ['match', 'match.homeTeam', 'match.awayTeam'],
    });
    if (!asset) throw new NotFoundException('Asset not found');
    return asset;
  }

  async delete(id: string, userId: string): Promise<void> {
    const asset = await this.findById(id, userId);
    await this.assetRepo.remove(asset);
  }

  async incrementDownload(id: string): Promise<void> {
    await this.assetRepo
      .createQueryBuilder()
      .update(GeneratedAsset)
      .set({ downloadCount: () => 'downloadCount + 1' })
      .where('id = :id', { id })
      .execute();
  }

  async getUsageSummary(userId: string): Promise<{
    total: number;
    byType: Record<string, number>;
    creditsUsed: number;
  }> {
    const results = await this.assetRepo
      .createQueryBuilder('asset')
      .select('asset.type', 'type')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(asset.creditsCost)', 'credits')
      .where('asset.userId = :userId', { userId })
      .groupBy('asset.type')
      .getRawMany<{ type: string; count: string; credits: string }>();

    const byType: Record<string, number> = {};
    let total = 0;
    let creditsUsed = 0;

    for (const row of results) {
      byType[row.type] = parseInt(row.count);
      total += parseInt(row.count);
      creditsUsed += parseInt(row.credits || '0');
    }

    return { total, byType, creditsUsed };
  }
}