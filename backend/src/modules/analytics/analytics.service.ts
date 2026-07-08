import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GeneratedAsset } from '../assets/entities/generated-asset.entity';
import { CreditTransaction } from '../credits/entities/credit-transaction.entity';

export interface AnalyticsSummary {
  totalAssets: number;
  creditsUsed: number;
  creditsRemaining: number;
  byType: Record<string, number>;
  last30Days: { date: string; count: number }[];
  topAssetType: string | null;
}

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(GeneratedAsset)
    private readonly assetRepo: Repository<GeneratedAsset>,
    @InjectRepository(CreditTransaction)
    private readonly creditRepo: Repository<CreditTransaction>,
  ) {}

  async getSummary(userId: string, currentCredits: number): Promise<AnalyticsSummary> {
    // Asset counts by type
    const byTypeRaw = await this.assetRepo
      .createQueryBuilder('asset')
      .select('asset.type', 'type')
      .addSelect('COUNT(*)', 'count')
      .where('asset.userId = :userId', { userId })
      .groupBy('asset.type')
      .getRawMany<{ type: string; count: string }>();

    const byType: Record<string, number> = {};
    let totalAssets = 0;
    for (const row of byTypeRaw) {
      byType[row.type] = parseInt(row.count);
      totalAssets += parseInt(row.count);
    }

    // Credits used (sum of negative consume transactions)
    const creditsUsedRaw = await this.creditRepo
      .createQueryBuilder('tx')
      .select('SUM(ABS(tx.amount))', 'sum')
      .where('tx.userId = :userId', { userId })
      .andWhere('tx.transactionType = :type', { type: 'consume' })
      .getRawOne<{ sum: string }>();

    const creditsUsed = parseInt(creditsUsedRaw?.sum || '0');

    // Last 30 days activity
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyRaw = await this.assetRepo
      .createQueryBuilder('asset')
      .select("TO_CHAR(asset.createdAt, 'YYYY-MM-DD')", 'date')
      .addSelect('COUNT(*)', 'count')
      .where('asset.userId = :userId', { userId })
      .andWhere('asset.createdAt >= :from', { from: thirtyDaysAgo })
      .groupBy('date')
      .orderBy('date', 'ASC')
      .getRawMany<{ date: string; count: string }>();

    const last30Days = dailyRaw.map((d) => ({
      date: d.date,
      count: parseInt(d.count),
    }));

    // Top asset type
    const topAssetType =
      Object.entries(byType).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

    return {
      totalAssets,
      creditsUsed,
      creditsRemaining: currentCredits,
      byType,
      last30Days,
      topAssetType,
    };
  }
}