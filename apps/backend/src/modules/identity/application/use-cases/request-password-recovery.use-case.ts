import { Inject, Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { IUserRepository, USER_REPOSITORY } from '../../domain/repositories/user.repository.interface';
import { IPasswordHasher, PASSWORD_HASHER } from '../ports/password-hasher.port';
import { IAuditLogger, AUDIT_LOGGER } from '../ports/audit-logger.port';
import { User } from '../../domain/entities/user.entity';

export interface RequestPasswordRecoveryInput {
  email: string;
  ipAddress?: string;
  correlationId?: string;
}

export interface RequestPasswordRecoveryOutput {
  /** Returned ONLY in non-production for testing. In production this must be sent via email. */
  resetToken?: string;
}

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes

@Injectable()
export class RequestPasswordRecoveryUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: IUserRepository,
    @Inject(PASSWORD_HASHER) private readonly hasher: IPasswordHasher,
    @Inject(AUDIT_LOGGER) private readonly audit: IAuditLogger,
  ) {}

  async execute(input: RequestPasswordRecoveryInput): Promise<RequestPasswordRecoveryOutput> {
    const user = await this.userRepo.findByEmail(input.email.toLowerCase().trim());

    // Always return success to avoid user enumeration
    if (!user?.isActive) {
      return {};
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

    const updated = User.create({
      ...user,
      passwordResetTokenHash: tokenHash,
      passwordResetTokenExpiresAt: expiresAt,
      updatedAt: new Date(),
    });

    await this.userRepo.update(updated);

    await this.audit.log({
      event: 'auth.password_recovery.requested',
      userId: user.id,
      ipAddress: input.ipAddress,
      correlationId: input.correlationId,
    });

    // In production this token should be emailed — not returned
    if (process.env.NODE_ENV !== 'production') {
      return { resetToken: rawToken };
    }
    return {};
  }
}
