import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException } from '@nestjs/common';
import { CreditsService } from './credits.service';
import {
  CreditTransaction,
  CreditTransactionType,
} from './entities/credit-transaction.entity';
import { UsersService } from '../users/users.service';
import { PlanType, UserRole } from '../users/entities/user.entity';

describe('CreditsService', () => {
  let service: CreditsService;
  let usersService: jest.Mocked<UsersService>;
  let txRepo: {
    save: jest.Mock;
    create: jest.Mock;
    find: jest.Mock;
  };

  const baseUser = {
    id: 'user-1',
    name: 'Test User',
    email: 'test@example.com',
    password: 'hashed',
    role: UserRole.USER,
    plan: PlanType.FREE,
    avatar: '',
    emailVerified: false,
    emailVerificationToken: '',
    passwordResetToken: '',
    passwordResetExpires: null as unknown as Date,
    refreshToken: '',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    txRepo = {
      save:   jest.fn((entity: unknown) => Promise.resolve(entity)),
      create: jest.fn((entity: unknown) => entity),
      find:   jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreditsService,
        {
          provide: getRepositoryToken(CreditTransaction),
          useValue: txRepo,
        },
        {
          provide: UsersService,
          useValue: {
            findById:       jest.fn(),
            deductCredits:  jest.fn(),
            addCredits:     jest.fn(),
          },
        },
      ],
    }).compile();

    service      = module.get(CreditsService);
    usersService = module.get(UsersService);
  });

  describe('consume', () => {
    it('should deduct credits and log a transaction when balance is sufficient', async () => {
      usersService.findById.mockResolvedValue(
        { ...baseUser, credits: 10 } as never,
      );
      usersService.deductCredits.mockResolvedValue(undefined);

      await service.consume('user-1', 'script', 'Generated tiktok_script');

      expect(usersService.deductCredits).toHaveBeenCalledWith('user-1', 1);
      expect(txRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user-1',
          amount: -1,
          transactionType: CreditTransactionType.CONSUME,
          assetType: 'script',
        }),
      );
    });

    it('should throw BadRequestException when credits are insufficient', async () => {
      usersService.findById.mockResolvedValue(
        { ...baseUser, credits: 0 } as never,
      );

      await expect(
        service.consume('user-1', 'video', 'Generated video'),
      ).rejects.toThrow(BadRequestException);

      expect(usersService.deductCredits).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException for unknown asset type', async () => {
      usersService.findById.mockResolvedValue(
        { ...baseUser, credits: 100 } as never,
      );

      await expect(
        service.consume('user-1', 'unknown_type', 'desc'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should deduct the correct cost for media_pack (50 credits)', async () => {
      usersService.findById.mockResolvedValue(
        { ...baseUser, credits: 100 } as never,
      );
      usersService.deductCredits.mockResolvedValue(undefined);

      await service.consume(
        'user-1',
        'media_pack',
        'Generated full media pack',
      );

      expect(usersService.deductCredits).toHaveBeenCalledWith('user-1', 50);
    });
  });

  describe('addCredits', () => {
    it('should add credits and log a bonus transaction', async () => {
      usersService.addCredits.mockResolvedValue(undefined);

      await service.addCredits(
        'user-1',
        500,
        CreditTransactionType.BONUS,
        'Plan upgrade',
      );

      expect(usersService.addCredits).toHaveBeenCalledWith('user-1', 500);
      expect(txRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user-1',
          amount: 500,
          transactionType: CreditTransactionType.BONUS,
        }),
      );
    });
  });

  describe('getBalance', () => {
    it('should return current user credits', async () => {
      usersService.findById.mockResolvedValue(
        { ...baseUser, credits: 42 } as never,
      );

      const balance = await service.getBalance('user-1');
      expect(balance).toBe(42);
    });
  });
});