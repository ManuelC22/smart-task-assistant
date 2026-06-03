import { User } from '../../domain/entities/user.entity';
import { UserOrmEntity } from '../persistence/user.orm-entity';

export class UserMapper {
  static toDomain(orm: UserOrmEntity): User {
    return User.create({
      id: orm.id,
      email: orm.email,
      passwordHash: orm.passwordHash,
      isActive: orm.isActive,
      emailVerified: orm.emailVerified,
      passwordResetTokenHash: orm.passwordResetTokenHash,
      passwordResetTokenExpiresAt: orm.passwordResetTokenExpiresAt,
      createdAt: orm.createdAt,
      updatedAt: orm.updatedAt,
      deletedAt: orm.deletedAt,
    });
  }

  static toOrm(domain: User): UserOrmEntity {
    const orm = new UserOrmEntity();
    orm.id = domain.id;
    orm.email = domain.email;
    orm.passwordHash = domain.passwordHash;
    orm.isActive = domain.isActive;
    orm.emailVerified = domain.emailVerified;
    orm.passwordResetTokenHash = domain.passwordResetTokenHash;
    orm.passwordResetTokenExpiresAt = domain.passwordResetTokenExpiresAt;
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    orm.deletedAt = domain.deletedAt;
    return orm;
  }
}
