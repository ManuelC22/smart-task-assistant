import { UnauthorizedException } from '@nestjs/common';
import { LoginUseCase } from './login.use-case';
import { User } from '../../domain/entities/user.entity';
import { IUserRepository } from '../../domain/repositories/user.repository.interface';
import { IRefreshTokenRepository } from '../../domain/repositories/refresh-token.repository.interface';
import { IPasswordHasher } from '../ports/password-hasher.port';
import { ITokenService } from '../ports/token-service.port';
import { IAuditLogger } from '../ports/audit-logger.port';
import { MetricsService } from '../../../../shared/observability/metrics.service';

const makeUser = (overrides: Partial<Parameters<typeof User.create>[0]> = {}): User =>
  User.create({
    id: 'user-id',
    email: 'user@example.com',
    passwordHash: '$argon2id$hash',
    isActive: true,
    emailVerified: false,
    passwordResetTokenHash: null,
    passwordResetTokenExpiresAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    ...overrides,
  });

describe('LoginUseCase', () => {
  let useCase: LoginUseCase;
  let userRepo: jest.Mocked<IUserRepository>;
  let tokenRepo: jest.Mocked<IRefreshTokenRepository>;
  let hasher: jest.Mocked<IPasswordHasher>;
  let tokenService: jest.Mocked<ITokenService>;
  let audit: jest.Mocked<IAuditLogger>;
  let metrics: jest.Mocked<MetricsService>;

  beforeEach(() => {
    userRepo = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      findByPasswordResetToken: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
    };
    tokenRepo = {
      findByTokenHash: jest.fn(),
      findActiveByUserId: jest.fn(),
      save: jest.fn(),
      revokeById: jest.fn(),
      revokeAllByUserId: jest.fn(),
    };
    hasher = { hash: jest.fn(), verify: jest.fn() };
    tokenService = { generateTokenPair: jest.fn(), verifyAccessToken: jest.fn() };
    audit = { log: jest.fn() };
    metrics = { increment: jest.fn(), recordLatency: jest.fn(), getCounter: jest.fn(), getPercentile: jest.fn(), snapshot: jest.fn() } as unknown as jest.Mocked<MetricsService>;

    useCase = new LoginUseCase(userRepo, tokenRepo, hasher, tokenService, audit, metrics);
  });

  it('should return tokens on valid credentials', async () => {
    const user = makeUser();
    userRepo.findByEmail.mockResolvedValue(user);
    hasher.verify.mockResolvedValue(true);
    tokenService.generateTokenPair.mockReturnValue({
      accessToken: 'access',
      refreshToken: 'refresh',
      refreshTokenExpiresAt: new Date(Date.now() + 86400000),
    });

    const result = await useCase.execute({ email: 'user@example.com', password: 'password123' });

    expect(result.accessToken).toBe('access');
    expect(result.refreshToken).toBe('refresh');
    expect(tokenRepo.save).toHaveBeenCalledTimes(1);
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'auth.login.success' }),
    );
  });

  it('should throw UnauthorizedException when user not found', async () => {
    userRepo.findByEmail.mockResolvedValue(null);
    hasher.hash.mockResolvedValue('dummy');

    await expect(
      useCase.execute({ email: 'noone@example.com', password: 'password123' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should throw UnauthorizedException when password is invalid', async () => {
    const user = makeUser();
    userRepo.findByEmail.mockResolvedValue(user);
    hasher.verify.mockResolvedValue(false);

    await expect(
      useCase.execute({ email: 'user@example.com', password: 'wrongpassword' }),
    ).rejects.toThrow(UnauthorizedException);

    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'auth.login.failed' }),
    );
  });

  it('should throw UnauthorizedException when user is inactive', async () => {
    const user = makeUser({ isActive: false });
    userRepo.findByEmail.mockResolvedValue(user);
    hasher.hash.mockResolvedValue('dummy');

    await expect(
      useCase.execute({ email: 'user@example.com', password: 'password123' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
