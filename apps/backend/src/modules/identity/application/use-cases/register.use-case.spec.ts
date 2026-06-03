import { ConflictException } from '@nestjs/common';
import { RegisterUseCase } from './register.use-case';
import { IUserRepository } from '../../domain/repositories/user.repository.interface';
import { IPasswordHasher } from '../ports/password-hasher.port';
import { IAuditLogger } from '../ports/audit-logger.port';

const mockUserRepo = (): jest.Mocked<IUserRepository> => ({
  findById: jest.fn(),
  findByEmail: jest.fn(),
  findByPasswordResetToken: jest.fn(),
  save: jest.fn(),
  update: jest.fn(),
});

const mockHasher = (): jest.Mocked<IPasswordHasher> => ({
  hash: jest.fn().mockResolvedValue('$argon2id$hashed'),
  verify: jest.fn(),
});

const mockAudit = (): jest.Mocked<IAuditLogger> => ({
  log: jest.fn(),
});

describe('RegisterUseCase', () => {
  let useCase: RegisterUseCase;
  let userRepo: jest.Mocked<IUserRepository>;
  let hasher: jest.Mocked<IPasswordHasher>;
  let audit: jest.Mocked<IAuditLogger>;

  beforeEach(() => {
    userRepo = mockUserRepo();
    hasher = mockHasher();
    audit = mockAudit();
    useCase = new RegisterUseCase(userRepo, hasher, audit);
  });

  it('should register a new user successfully', async () => {
    userRepo.findByEmail.mockResolvedValue(null);

    const result = await useCase.execute({
      email: 'test@example.com',
      password: 'securePassword123',
    });

    expect(result.email).toBe('test@example.com');
    expect(result.userId).toBeDefined();
    expect(userRepo.save).toHaveBeenCalledTimes(1);
    expect(hasher.hash).toHaveBeenCalledWith('securePassword123');
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'user.registered' }),
    );
  });

  it('should normalize email to lowercase', async () => {
    userRepo.findByEmail.mockResolvedValue(null);

    const result = await useCase.execute({
      email: 'TEST@EXAMPLE.COM',
      password: 'securePassword123',
    });

    expect(result.email).toBe('test@example.com');
  });

  it('should throw ConflictException when email is already registered', async () => {
    const { User } = await import('../../domain/entities/user.entity');
    userRepo.findByEmail.mockResolvedValue(
      User.create({
        id: 'existing-id',
        email: 'test@example.com',
        passwordHash: 'hash',
        isActive: true,
        emailVerified: false,
        passwordResetTokenHash: null,
        passwordResetTokenExpiresAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      }),
    );

    await expect(
      useCase.execute({ email: 'test@example.com', password: 'securePassword123' }),
    ).rejects.toThrow(ConflictException);

    expect(userRepo.save).not.toHaveBeenCalled();
  });
});
