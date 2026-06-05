import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import * as crypto from 'crypto';
import { MetricsService } from '../../../../shared/observability/metrics.service';
import { IUserRepository, USER_REPOSITORY } from '../../domain/repositories/user.repository.interface';
import { IRefreshTokenRepository, REFRESH_TOKEN_REPOSITORY } from '../../domain/repositories/refresh-token.repository.interface';
import { RefreshToken } from '../../domain/entities/refresh-token.entity';
import { ITokenService, TOKEN_SERVICE, TokenPair } from '../ports/token-service.port';
import { IAuditLogger, AUDIT_LOGGER } from '../ports/audit-logger.port';

export interface RefreshTokenInput {
  refreshToken: string;
  ipAddress?: string;
  userAgent?: string;
  correlationId?: string;
}

export interface RefreshTokenOutput extends TokenPair {
  userId: string;
}

@Injectable()
export class RefreshTokenUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: IUserRepository,
    @Inject(REFRESH_TOKEN_REPOSITORY) private readonly tokenRepo: IRefreshTokenRepository,
    @Inject(TOKEN_SERVICE) private readonly tokenService: ITokenService,
    @Inject(AUDIT_LOGGER) private readonly audit: IAuditLogger,
    private readonly metrics: MetricsService,
  ) {}

  async execute(input: RefreshTokenInput): Promise<RefreshTokenOutput> {
    const incomingHash = crypto.createHash('sha256').update(input.refreshToken).digest('hex');
    const storedToken = await this.tokenRepo.findByTokenHash(incomingHash);

    if (!storedToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Reuse detection: token was already revoked — revoke all user tokens (token theft)
    if (storedToken.revoked) {
      await this.tokenRepo.revokeAllByUserId(storedToken.userId);
      await this.audit.log({
        event: 'auth.refresh_token.reuse_detected',
        userId: storedToken.userId,
        ipAddress: input.ipAddress,
        correlationId: input.correlationId,
      });
      this.metrics.increment('auth_invalid_refresh_total');
      throw new UnauthorizedException('Refresh token reuse detected');
    }

    if (!storedToken.isValid(new Date())) {
      throw new UnauthorizedException('Refresh token expired');
    }

    const user = await this.userRepo.findById(storedToken.userId);
    if (!user?.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }

    // Rotate: revoke old token and issue new pair
    await this.tokenRepo.revokeById(storedToken.id);

    const tokenPair = this.tokenService.generateTokenPair(user.id, user.email);
    const newHash = crypto.createHash('sha256').update(tokenPair.refreshToken).digest('hex');

    const newRefreshToken = RefreshToken.create({
      id: uuidv4(),
      userId: user.id,
      tokenHash: newHash,
      revoked: false,
      ipAddress: input.ipAddress ?? null,
      userAgent: input.userAgent ?? null,
      expiresAt: tokenPair.refreshTokenExpiresAt,
      createdAt: new Date(),
    });

    await this.tokenRepo.save(newRefreshToken);

    await this.audit.log({
      event: 'auth.refresh_token.rotated',
      userId: user.id,
      ipAddress: input.ipAddress,
      correlationId: input.correlationId,
    });

    return { ...tokenPair, userId: user.id };
  }
}
