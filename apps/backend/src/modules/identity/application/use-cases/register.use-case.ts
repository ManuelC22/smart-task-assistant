import { ConflictException, Inject, Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../../domain/entities/user.entity';
import { IUserRepository, USER_REPOSITORY } from '../../domain/repositories/user.repository.interface';
import { IPasswordHasher, PASSWORD_HASHER } from '../ports/password-hasher.port';
import { IAuditLogger, AUDIT_LOGGER } from '../ports/audit-logger.port';

export interface RegisterInput {
  email: string;
  password: string;
  fullName?: string | null;
  ipAddress?: string;
  userAgent?: string;
  correlationId?: string;
}

export interface RegisterOutput {
  userId: string;
  email: string;
}

@Injectable()
export class RegisterUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: IUserRepository,
    @Inject(PASSWORD_HASHER) private readonly hasher: IPasswordHasher,
    @Inject(AUDIT_LOGGER) private readonly audit: IAuditLogger,
  ) {}

  async execute(input: RegisterInput): Promise<RegisterOutput> {
    const existing = await this.userRepo.findByEmail(input.email.toLowerCase().trim());
    if (existing) {
      // Avoid user enumeration: same message for existing and new
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await this.hasher.hash(input.password);
    const now = new Date();

    const user = User.create({
      id: uuidv4(),
      email: input.email.toLowerCase().trim(),
      passwordHash,
      isActive: true,
      emailVerified: false,
      passwordResetTokenHash: null,
      passwordResetTokenExpiresAt: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    });

    await this.userRepo.save(user, {
      fullName: input.fullName ?? null,
    });

    await this.audit.log({
      event: 'user.registered',
      userId: user.id,
      ipAddress: input.ipAddress,
      userAgent: input.userAgent,
      correlationId: input.correlationId,
    });

    return { userId: user.id, email: user.email };
  }
}
