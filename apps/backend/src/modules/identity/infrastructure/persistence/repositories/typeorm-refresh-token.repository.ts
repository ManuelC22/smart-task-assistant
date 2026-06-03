import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IRefreshTokenRepository } from '../../../domain/repositories/refresh-token.repository.interface';
import { RefreshToken } from '../../../domain/entities/refresh-token.entity';
import { RefreshTokenOrmEntity } from '../refresh-token.orm-entity';
import { RefreshTokenMapper } from '../../mappers/refresh-token.mapper';

@Injectable()
export class TypeOrmRefreshTokenRepository implements IRefreshTokenRepository {
  constructor(
    @InjectRepository(RefreshTokenOrmEntity)
    private readonly repo: Repository<RefreshTokenOrmEntity>,
  ) {}

  async findByTokenHash(hash: string): Promise<RefreshToken | null> {
    const orm = await this.repo.findOne({ where: { tokenHash: hash } });
    return orm ? RefreshTokenMapper.toDomain(orm) : null;
  }

  async findActiveByUserId(userId: string): Promise<RefreshToken[]> {
    const orms = await this.repo.find({ where: { userId, revoked: false } });
    return orms.map((orm) => RefreshTokenMapper.toDomain(orm));
  }

  async save(token: RefreshToken): Promise<void> {
    await this.repo.insert({
      id: token.id,
      userId: token.userId,
      tokenHash: token.tokenHash,
      revoked: token.revoked,
      ipAddress: token.ipAddress,
      userAgent: token.userAgent,
      expiresAt: token.expiresAt,
      createdAt: token.createdAt,
    });
  }

  async revokeById(id: string): Promise<void> {
    await this.repo.update({ id }, { revoked: true });
  }

  async revokeAllByUserId(userId: string): Promise<void> {
    await this.repo.update({ userId, revoked: false }, { revoked: true });
  }
}
