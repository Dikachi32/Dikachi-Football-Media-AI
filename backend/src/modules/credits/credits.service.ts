import {
  Injectable,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  CreditTransaction,
  CreditTransactionType,
} from './entities/credit-transaction.entity';
import { UsersService } from '../users/users.service';

export const CREDIT_COSTS: Record<string, number> = {
  script: 1,
  social_post: 1,
  analysis: 2,
  thumbnail: 3,
  poster: 5,
  voiceover: 10,
  video: 25,
  media_pack: 50,
};

@Injectable()
export class CreditsService {
  private readonly logger = new Logger(CreditsService.name);

  constructor(
    @InjectRepository(CreditTransaction)
    private readonly txRepo: Repository<CreditTransaction>,
    private readonly usersService: UsersService,
  ) {}

  async consume(
    userId: string,
    assetType: string,
    description: string,
  ): Promise<void> {
    const cost = CREDIT_COSTS[assetType];
    if (!cost) throw new BadRequestException(`Unknown asset type: ${assetType}`);

    const user = await this.usersService.findById(userId);
    if (user.credits < cost) {
      throw new BadRequestException(
        `Insufficient credits. This action requires ${cost} credits but you have ${user.credits}.`
      );
    }

    await this.usersService.deductCredits(userId, cost);

    await this.txRepo.save(
      this.txRepo.create({
        userId,
        amount: -cost,
        transactionType: CreditTransactionType.CONSUME,
        description,
        assetType,
      }),
    );

    this.logger.log(`Consumed ${cost} credits for user ${userId} (${assetType})`);
  }

  async addCredits(
    userId: string,
    amount: number,
    type: CreditTransactionType,
    description: string,
  ): Promise<void> {
    await this.usersService.addCredits(userId, amount);
    await this.txRepo.save(
      this.txRepo.create({
        userId,
        amount,
        transactionType: type,
        description,
      }),
    );
  }

  async getBalance(userId: string): Promise<number> {
    const user = await this.usersService.findById(userId);
    return user.credits;
  }

  async getHistory(userId: string, limit = 50): Promise<CreditTransaction[]> {
    return this.txRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}