import { RefreshToken } from '../../domain/entities/refresh-token.entity';
import { RefreshTokenOrmEntity } from '../persistence/refresh-token.orm-entity';

export class RefreshTokenMapper {
  static toDomain(orm: RefreshTokenOrmEntity): RefreshToken {
    return RefreshToken.create({
      id: orm.id,
      userId: orm.userId,
      tokenHash: orm.tokenHash,
      revoked: orm.revoked,
      ipAddress: orm.ipAddress,
      userAgent: orm.userAgent,
      expiresAt: orm.expiresAt,
      createdAt: orm.createdAt,
    });
  }

  static toOrm(domain: RefreshToken): RefreshTokenOrmEntity {
    const orm = new RefreshTokenOrmEntity();
    orm.id = domain.id;
    orm.userId = domain.userId;
    orm.tokenHash = domain.tokenHash;
    orm.revoked = domain.revoked;
    orm.ipAddress = domain.ipAddress;
    orm.userAgent = domain.userAgent;
    orm.expiresAt = domain.expiresAt;
    orm.createdAt = domain.createdAt;
    return orm;
  }
}
