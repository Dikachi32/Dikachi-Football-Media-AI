import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { GeneratedAsset } from '../assets/entities/generated-asset.entity';
import { Subscription } from '../billing/entities/subscription.entity';
import { CreditTransaction } from '../credits/entities/credit-transaction.entity';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, GeneratedAsset, Subscription, CreditTransaction]),
  ],
  providers: [AdminService],
  controllers: [AdminController],
})
export class AdminModule {}