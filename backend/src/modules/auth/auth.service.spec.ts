import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { UserRole, PlanType } from '../users/entities/user.entity';
import { EmailService } from '../../common/email/email.service';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: jest.Mocked<UsersService>;
  let jwtService: jest.Mocked<JwtService>;

  const mockUser = {
    id: 'user-uuid-1',
    name: 'Dikachi Baron',
    email: 'creator@example.com',
    password: '',
    role: UserRole.USER,
    plan: PlanType.FREE,
    credits: 50,
    avatar: '',
    isActive: true,
    emailVerified: false,
    emailVerificationToken: '',
    passwordResetToken: '',
    passwordResetExpires: null as unknown as Date,
    refreshToken: '',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: {
            create: jest.fn(),
            findByEmail: jest.fn(),
            findByRefreshToken: jest.fn(),
            updateRefreshToken: jest.fn(),
            setPasswordResetToken: jest.fn(),
            findByResetToken: jest.fn(),
            resetPassword: jest.fn(),
            verifyEmail: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            signAsync: jest.fn().mockResolvedValue('mock.jwt.token'),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, fallback?: unknown) => {
              const config: Record<string, unknown> = {
                JWT_SECRET: 'test-secret',
                JWT_EXPIRES_IN: '15m',
                JWT_REFRESH_SECRET: 'test-refresh-secret',
                JWT_REFRESH_EXPIRES_IN: '7d',
              };
              return config[key] ?? fallback;
            }),
          },
        },
        {
          provide: EmailService,
          useValue: {
            sendWelcome: jest.fn(),
            sendEmailVerification: jest.fn(),
            sendPasswordReset: jest.fn(),
          },
        },
      ],
    }).compile();

    service      = module.get(AuthService);
    usersService = module.get(UsersService);
    jwtService   = module.get(JwtService);
  });

  afterEach(() => jest.clearAllMocks());

  describe('register', () => {
    it('should create a user and return tokens', async () => {
      usersService.create.mockResolvedValue(mockUser as never);
      usersService.updateRefreshToken.mockResolvedValue(undefined);

      const result = await service.register({
        name: 'Dikachi Baron',
        email: 'creator@example.com',
        password: 'SecurePass123',
      });

      expect(result.user).toEqual(mockUser);
      expect(result.tokens.accessToken).toBe('mock.jwt.token');
      expect(result.tokens.refreshToken).toBe('mock.jwt.token');
      expect(usersService.create).toHaveBeenCalledWith(
        expect.objectContaining({ email: 'creator@example.com' }),
      );
      expect(jwtService.signAsync).toHaveBeenCalledTimes(2);
    });

    it('should propagate ConflictException for duplicate email', async () => {
      usersService.create.mockRejectedValue(
        new ConflictException('An account with this email already exists'),
      );

      await expect(
        service.register({
          name: 'Dikachi Baron',
          email: 'creator@example.com',
          password: 'SecurePass123',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('should return tokens for valid credentials', async () => {
      const hashed = await bcrypt.hash('SecurePass123', 12);
      usersService.findByEmail.mockResolvedValue(
        { ...mockUser, password: hashed } as never,
      );
      usersService.updateRefreshToken.mockResolvedValue(undefined);

      const result = await service.login({
        email: 'creator@example.com',
        password: 'SecurePass123',
      });

      expect(result.tokens.accessToken).toBe('mock.jwt.token');
      expect(usersService.findByEmail).toHaveBeenCalledWith(
        'creator@example.com',
        true,
      );
    });

    it('should throw UnauthorizedException for invalid password', async () => {
      const hashed = await bcrypt.hash('CorrectPassword', 12);
      usersService.findByEmail.mockResolvedValue(
        { ...mockUser, password: hashed } as never,
      );

      await expect(
        service.login({
          email: 'creator@example.com',
          password: 'WrongPassword',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when user does not exist', async () => {
      usersService.findByEmail.mockResolvedValue(null);

      await expect(
        service.login({
          email: 'nobody@example.com',
          password: 'anything',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for inactive account', async () => {
      const hashed = await bcrypt.hash('SecurePass123', 12);
      usersService.findByEmail.mockResolvedValue(
        { ...mockUser, password: hashed, isActive: false } as never,
      );

      await expect(
        service.login({
          email: 'creator@example.com',
          password: 'SecurePass123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('refreshTokens', () => {
    it('should issue new tokens for a valid refresh token', async () => {
      usersService.findByRefreshToken.mockResolvedValue(mockUser as never);
      usersService.updateRefreshToken.mockResolvedValue(undefined);

      const tokens = await service.refreshTokens('valid-refresh-token');

      expect(tokens.accessToken).toBe('mock.jwt.token');
      expect(usersService.updateRefreshToken).toHaveBeenCalled();
    });

    it('should throw UnauthorizedException for invalid refresh token', async () => {
      usersService.findByRefreshToken.mockResolvedValue(null);

      await expect(
        service.refreshTokens('invalid-token'),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});