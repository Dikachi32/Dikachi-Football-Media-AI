import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, PlanType, UserRole } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async create(data: {
    name: string;
    email: string;
    password: string;
    emailVerificationToken?: string;
  }): Promise<User> {
    const existing = await this.userRepo.findOne({
      where: { email: data.email },
    });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);
    const user = this.userRepo.create({
      name: data.name,
      email: data.email,
      password: hashedPassword,
      emailVerificationToken: data.emailVerificationToken,
      credits: 50,
      plan: PlanType.FREE,
      role: UserRole.USER,
    });

    return this.userRepo.save(user);
  }

  async findById(id: string): Promise<User> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByEmail(email: string, includePassword = false): Promise<User | null> {
    const qb = this.userRepo
      .createQueryBuilder('user')
      .where('user.email = :email', { email });

    if (includePassword) {
      qb.addSelect('user.password');
    }

    return qb.getOne();
  }

  // Fetch a user by ID including the password field (for password change verification)
  async findByEmailWithPassword(id: string): Promise<User | null> {
    return this.userRepo
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.id = :id', { id })
      .getOne();
  }

  async findByRefreshToken(token: string): Promise<User | null> {
    const qb = this.userRepo
      .createQueryBuilder('user')
      .addSelect('user.refreshToken')
      .where('user.refreshToken = :token', { token });
    return qb.getOne();
  }

  async updateRefreshToken(userId: string, token: string | null): Promise<void> {
    await this.userRepo.update(userId, { refreshToken: token ?? undefined });
  }

  async verifyEmail(token: string): Promise<User> {
    const user = await this.userRepo.findOne({
      where: { emailVerificationToken: token },
    });
    if (!user) throw new NotFoundException('Invalid verification token');

    user.emailVerified = true;
    user.emailVerificationToken = '';
    return this.userRepo.save(user);
  }

  async setPasswordResetToken(
    userId: string,
    token: string,
    expires: Date,
  ): Promise<void> {
    await this.userRepo.update(userId, {
      passwordResetToken: token,
      passwordResetExpires: expires,
    });
  }

  async findByResetToken(token: string): Promise<User | null> {
    return this.userRepo
      .createQueryBuilder('user')
      .where('user.passwordResetToken = :token', { token })
      .andWhere('user.passwordResetExpires > NOW()')
      .getOne();
  }

  async resetPassword(userId: string, newPassword: string): Promise<void> {
    const hashed = await bcrypt.hash(newPassword, 12);
    await this.userRepo.update(userId, {
      password: hashed,
      passwordResetToken: '',
      passwordResetExpires: undefined,
    });
  }

  async updateProfile(
    userId: string,
    data: { name?: string; avatar?: string },
  ): Promise<User> {
    if (Object.keys(data).length > 0) {
      await this.userRepo.update(userId, data);
    }
    return this.findById(userId);
  }

  async deductCredits(userId: string, amount: number): Promise<void> {
    await this.userRepo
      .createQueryBuilder()
      .update(User)
      .set({ credits: () => `credits - ${amount}` })
      .where('id = :userId AND credits >= :amount', { userId, amount })
      .execute();
  }

  async addCredits(userId: string, amount: number): Promise<void> {
    await this.userRepo
      .createQueryBuilder()
      .update(User)
      .set({ credits: () => `credits + ${amount}` })
      .where('id = :userId', { userId })
      .execute();
  }
}