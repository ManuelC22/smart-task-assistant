import { UnauthorizedException } from '@nestjs/common';
import { RefreshTokenUseCase } from './refresh-token.use-case';
import { RefreshToken } from '../../domain/entities/refresh-token.entity';
import { User } from '../../domain/entities/user.entity';
import { IUserRepository } from '../../domain/repositories/user.repository.interface';
import { IRefreshTokenRepository } from '../../domain/repositories/refresh-token.repository.interface';
import { ITokenService } from '../ports/token-service.port';
import { IAuditLogger } from '../ports/audit-logger.port';
import { MetricsService } from '../../../../shared/observability/metrics.service';

const makeToken = (overrides: Partial<Parameters<typeof RefreshToken.create>[0]> = {}): RefreshToken =>
  RefreshToken.create({
    id: 'token-id',
    userId: 'user-id',
    tokenHash: 'will-be-replaced-by-sha256',
    revoked: false,
    ipAddress: null,
    userAgent: null,
    expiresAt: new Date(Date.now() + 86400000),
    createdAt: new Date(),
    ...overrides,
  });

describe('RefreshTokenUseCase', () => {
  let useCase: RefreshTokenUseCase;
  let userRepo: jest.Mocked<IUserRepository>;
  let tokenRepo: jest.Mocked<IRefreshTokenRepository>;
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
    tokenService = { generateTokenPair: jest.fn(), verifyAccessToken: jest.fn() };
    audit = { log: jest.fn() };
    metrics = { increment: jest.fn(), recordLatency: jest.fn(), getCounter: jest.fn(), getPercentile: jest.fn(), snapshot: jest.fn() } as unknown as jest.Mocked<MetricsService>;

    useCase = new RefreshTokenUseCase(userRepo, tokenRepo, tokenService, audit, metrics);
  });

  it('should rotate the token and return new pair', async () => {
    const token = makeToken();
    tokenRepo.findByTokenHash.mockResolvedValue(token);
    userRepo.findById.mockResolvedValue(
      User.create({
        id: 'user-id', email: 'u@e.com', passwordHash: 'h',
        isActive: true, emailVerified: false, passwordResetTokenHash: null,
        passwordResetTokenExpiresAt: null, createdAt: new Date(),
        updatedAt: new Date(), deletedAt: null,
      }),
    );
    tokenService.generateTokenPair.mockReturnValue({
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
      refreshTokenExpiresAt: new Date(Date.now() + 86400000),
    });

    const result = await useCase.execute({ refreshToken: 'raw-token' });

    expect(result.accessToken).toBe('new-access');
    expect(tokenRepo.revokeById).toHaveBeenCalledWith('token-id');
    expect(tokenRepo.save).toHaveBeenCalledTimes(1);
  });

  it('should revoke all tokens and throw on reuse detection', async () => {
    const revokedToken = makeToken({ revoked: true });
    tokenRepo.findByTokenHash.mockResolvedValue(revokedToken);

    await expect(useCase.execute({ refreshToken: 'raw-token' })).rejects.toThrow(UnauthorizedException);

    expect(tokenRepo.revokeAllByUserId).toHaveBeenCalledWith('user-id');
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'auth.refresh_token.reuse_detected' }),
    );
  });

  it('should throw when token not found', async () => {
    tokenRepo.findByTokenHash.mockResolvedValue(null);
    await expect(useCase.execute({ refreshToken: 'unknown' })).rejects.toThrow(UnauthorizedException);
  });

  it('should throw when token is expired', async () => {
    const expired = makeToken({ expiresAt: new Date(Date.now() - 1000) });
    tokenRepo.findByTokenHash.mockResolvedValue(expired);
    await expect(useCase.execute({ refreshToken: 'raw-token' })).rejects.toThrow(UnauthorizedException);
  });
});
