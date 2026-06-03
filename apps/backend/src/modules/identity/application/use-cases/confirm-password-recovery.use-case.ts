import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { IUserRepository, USER_REPOSITORY } from '../../domain/repositories/user.repository.interface';
import { IRefreshTokenRepository, REFRESH_TOKEN_REPOSITORY } from '../../domain/repositories/refresh-token.repository.interface';
import { IPasswordHasher, PASSWORD_HASHER } from '../ports/password-hasher.port';
import { IAuditLogger, AUDIT_LOGGER } from '../ports/audit-logger.port';
import { User } from '../../domain/entities/user.entity';

export interface ConfirmPasswordRecoveryInput {
  token: string;
  newPassword: string;
  ipAddress?: string;
  correlationId?: string;
}

@Injectable()
export class ConfirmPasswordRecoveryUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: IUserRepository,
    @Inject(REFRESH_TOKEN_REPOSITORY) private readonly tokenRepo: IRefreshTokenRepository,
    @Inject(PASSWORD_HASHER) private readonly hasher: IPasswordHasher,
    @Inject(AUDIT_LOGGER) private readonly audit: IAuditLogger,
  ) {}

  async execute(input: ConfirmPasswordRecoveryInput): Promise<void> {
    const tokenHash = crypto.createHash('sha256').update(input.token).digest('hex');

    const user = await this.userRepo.findByPasswordResetToken(tokenHash);

    if (!user?.hasValidPasswordResetToken(input.token, new Date())) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const newPasswordHash = await this.hasher.hash(input.newPassword);

    const updated = User.create({
      ...user,
      passwordHash: newPasswordHash,
      passwordResetTokenHash: null,
      passwordResetTokenExpiresAt: null,
      updatedAt: new Date(),
    });

    await this.userRepo.update(updated);

    // Revoke all existing sessions after password change
    await this.tokenRepo.revokeAllByUserId(user.id);

    await this.audit.log({
      event: 'auth.password_recovery.confirmed',
      userId: user.id,
      ipAddress: input.ipAddress,
      correlationId: input.correlationId,
    });
  }
}

