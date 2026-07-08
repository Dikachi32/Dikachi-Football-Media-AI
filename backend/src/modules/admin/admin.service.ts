import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { GeneratedAsset } from '../assets/entities/generated-asset.entity';
import { Subscription, SubscriptionStatus } from '../billing/entities/subscription.entity';
import { CreditTransaction, CreditTransactionType } from '../credits/entities/credit-transaction.entity';
import { UpdateUserAdminDto, AdminListQueryDto } from './dto/admin.dto';

export interface PlatformOverview {
  totalUsers: number;
  activeSubscriptions: number;
  totalAssetsGenerated: number;
  totalCreditsConsumed: number;
  usersByPlan: Record<string, number>;
  assetsByType: Record<string, number>;
  newUsersLast30Days: { date: string; count: number }[];
  revenueEstimateMonthly: number;
}

const PLAN_PRICES: Record<string, number> = {
  free: 0,
  creator: 19,
  pro: 49,
  agency: 149,
};

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(GeneratedAsset)
    private readonly assetRepo: Repository<GeneratedAsset>,
    @InjectRepository(Subscription)
    private readonly subRepo: Repository<Subscription>,
    @InjectRepository(CreditTransaction)
    private readonly creditRepo: Repository<CreditTransaction>,
  ) {}

  // ── Platform Overview ────────────────────────────────────────────────────

  async getOverview(): Promise<PlatformOverview> {
    const totalUsers = await this.userRepo.count();

    const activeSubscriptions = await this.subRepo.count({
      where: { status: SubscriptionStatus.ACTIVE },
    });

    const totalAssetsGenerated = await this.assetRepo.count();

    const creditsConsumedRaw = await this.creditRepo
      .createQueryBuilder('tx')
      .select('SUM(ABS(tx.amount))', 'sum')
      .where('tx.transactionType = :type', { type: CreditTransactionType.CONSUME })
      .getRawOne<{ sum: string }>();
    const totalCreditsConsumed = parseInt(creditsConsumedRaw?.sum || '0');

    // Users by plan
    const usersByPlanRaw = await this.userRepo
      .createQueryBuilder('user')
      .select('user.plan', 'plan')
      .addSelect('COUNT(*)', 'count')
      .groupBy('user.plan')
      .getRawMany<{ plan: string; count: string }>();

    const usersByPlan: Record<string, number> = {};
    let revenueEstimateMonthly = 0;
    for (const row of usersByPlanRaw) {
      const count = parseInt(row.count);
      usersByPlan[row.plan] = count;
      revenueEstimateMonthly += (PLAN_PRICES[row.plan] ?? 0) * count;
    }

    // Assets by type
    const assetsByTypeRaw = await this.assetRepo
      .createQueryBuilder('asset')
      .select('asset.type', 'type')
      .addSelect('COUNT(*)', 'count')
      .groupBy('asset.type')
      .getRawMany<{ type: string; count: string }>();

    const assetsByType: Record<string, number> = {};
    for (const row of assetsByTypeRaw) {
      assetsByType[row.type] = parseInt(row.count);
    }

    // New users last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const newUsersRaw = await this.userRepo
      .createQueryBuilder('user')
      .select("TO_CHAR(user.createdAt, 'YYYY-MM-DD')", 'date')
      .addSelect('COUNT(*)', 'count')
      .where('user.createdAt >= :from', { from: thirtyDaysAgo })
      .groupBy('date')
      .orderBy('date', 'ASC')
      .getRawMany<{ date: string; count: string }>();

    const newUsersLast30Days = newUsersRaw.map((r) => ({
      date: r.date,
      count: parseInt(r.count),
    }));

    return {
      totalUsers,
      activeSubscriptions,
      totalAssetsGenerated,
      totalCreditsConsumed,
      usersByPlan,
      assetsByType,
      newUsersLast30Days,
      revenueEstimateMonthly,
    };
  }

  // ── User Management ──────────────────────────────────────────────────────

  async listUsers(query: AdminListQueryDto): Promise<{ data: User[]; total: number }> {
    const { page = 1, limit = 20, search } = query;

    const qb = this.userRepo.createQueryBuilder('user');

    if (search) {
      qb.where('user.name ILIKE :search OR user.email ILIKE :search', {
        search: `%${search}%`,
      });
    }

    const [data, total] = await qb
      .orderBy('user.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total };
  }

  async getUserDetail(userId: string): Promise<{
    user: User;
    subscription: Subscription | null;
    assetCount: number;
    creditsConsumed: number;
  }> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const subscription = await this.subRepo.findOne({ where: { userId } });
    const assetCount = await this.assetRepo.count({ where: { userId } });

    const creditsRaw = await this.creditRepo
      .createQueryBuilder('tx')
      .select('SUM(ABS(tx.amount))', 'sum')
      .where('tx.userId = :userId', { userId })
      .andWhere('tx.transactionType = :type', { type: CreditTransactionType.CONSUME })
      .getRawOne<{ sum: string }>();

    return {
      user,
      subscription,
      assetCount,
      creditsConsumed: parseInt(creditsRaw?.sum || '0'),
    };
  }

  async updateUser(userId: string, dto: UpdateUserAdminDto): Promise<User> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    Object.assign(user, dto);
    return this.userRepo.save(user);
  }

  async deactivateUser(userId: string): Promise<void> {
    await this.userRepo.update(userId, { isActive: false });
  }

  async reactivateUser(userId: string): Promise<void> {
    await this.userRepo.update(userId, { isActive: true });
  }

  // ── Asset Moderation ──────────────────────────────────────────────────────

  async listRecentAssets(limit = 50): Promise<GeneratedAsset[]> {
    return this.assetRepo.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async deleteAsset(assetId: string): Promise<void> {
    const asset = await this.assetRepo.findOne({ where: { id: assetId } });
    if (!asset) throw new NotFoundException('Asset not found');
    await this.assetRepo.remove(asset);
  }
}