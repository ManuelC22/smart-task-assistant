import { Inject, Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { IRefreshTokenRepository, REFRESH_TOKEN_REPOSITORY } from '../../domain/repositories/refresh-token.repository.interface';
import { IAuditLogger, AUDIT_LOGGER } from '../ports/audit-logger.port';

export interface LogoutInput {
  refreshToken: string;
  userId: string;
  ipAddress?: string;
  correlationId?: string;
}

@Injectable()
export class LogoutUseCase {
  constructor(
    @Inject(REFRESH_TOKEN_REPOSITORY) private readonly tokenRepo: IRefreshTokenRepository,
    @Inject(AUDIT_LOGGER) private readonly audit: IAuditLogger,
  ) {}

  async execute(input: LogoutInput): Promise<void> {
    const tokenHash = crypto.createHash('sha256').update(input.refreshToken).digest('hex');
    const storedToken = await this.tokenRepo.findByTokenHash(tokenHash);

    if (storedToken?.userId === input.userId) {
      await this.tokenRepo.revokeById(storedToken.id);
    }

    await this.audit.log({
      event: 'auth.logout',
      userId: input.userId,
      ipAddress: input.ipAddress,
      correlationId: input.correlationId,
    });
  }
}
