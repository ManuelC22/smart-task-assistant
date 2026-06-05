import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import * as crypto from 'crypto';
import { MetricsService } from '../../../../shared/observability/metrics.service';
import { IUserRepository, USER_REPOSITORY } from '../../domain/repositories/user.repository.interface';
import { IRefreshTokenRepository, REFRESH_TOKEN_REPOSITORY } from '../../domain/repositories/refresh-token.repository.interface';
import { RefreshToken } from '../../domain/entities/refresh-token.entity';
import { IPasswordHasher, PASSWORD_HASHER } from '../ports/password-hasher.port';
import { ITokenService, TOKEN_SERVICE, TokenPair } from '../ports/token-service.port';
import { IAuditLogger, AUDIT_LOGGER } from '../ports/audit-logger.port';

export interface LoginInput {
  email: string;
  password: string;
  ipAddress?: string;
  userAgent?: string;
  correlationId?: string;
}

export interface LoginOutput extends TokenPair {
  userId: string;
  email: string;
}

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: IUserRepository,
    @Inject(REFRESH_TOKEN_REPOSITORY) private readonly tokenRepo: IRefreshTokenRepository,
    @Inject(PASSWORD_HASHER) private readonly hasher: IPasswordHasher,
    @Inject(TOKEN_SERVICE) private readonly tokenService: ITokenService,
    @Inject(AUDIT_LOGGER) private readonly audit: IAuditLogger,
    private readonly metrics: MetricsService,
  ) {}

  async execute(input: LoginInput): Promise<LoginOutput> {
    const user = await this.userRepo.findByEmail(input.email.toLowerCase().trim());

    // Constant-time path to prevent user enumeration
    if (!user?.isActive) {
      await this.hasher.hash('dummy-password-to-prevent-timing-attack');
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordValid = await this.hasher.verify(input.password, user.passwordHash);
    if (!passwordValid) {
      await this.audit.log({
        event: 'auth.login.failed',
        userId: user.id,
        ipAddress: input.ipAddress,
        correlationId: input.correlationId,
      });
      this.metrics.increment('auth_failures_total');
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokenPair = this.tokenService.generateTokenPair(user.id, user.email);
    const tokenHash = crypto.createHash('sha256').update(tokenPair.refreshToken).digest('hex');

    const refreshToken = RefreshToken.create({
      id: uuidv4(),
      userId: user.id,
      tokenHash,
      revoked: false,
      ipAddress: input.ipAddress ?? null,
      userAgent: input.userAgent ?? null,
      expiresAt: tokenPair.refreshTokenExpiresAt,
      createdAt: new Date(),
    });

    await this.tokenRepo.save(refreshToken);

    await this.audit.log({
      event: 'auth.login.success',
      userId: user.id,
      ipAddress: input.ipAddress,
      userAgent: input.userAgent,
      correlationId: input.correlationId,
    });

    return { ...tokenPair, userId: user.id, email: user.email };
  }
}
