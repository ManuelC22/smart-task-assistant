import { UserProfile } from '../../domain/entities/user-profile.entity';
import { UserProfileOrmEntity } from '../persistence/user-profile.orm-entity';

export class UserProfileMapper {
  static toDomain(orm: UserProfileOrmEntity): UserProfile {
    return UserProfile.create({
      id: orm.id,
      userId: orm.userId,
      fullName: orm.fullName,
      timezone: orm.timezone,
      createdAt: orm.createdAt,
      updatedAt: orm.updatedAt,
    });
  }

  static toOrm(domain: UserProfile): UserProfileOrmEntity {
    const orm = new UserProfileOrmEntity();
    orm.id = domain.id;
    orm.userId = domain.userId;
    orm.fullName = domain.fullName;
    orm.timezone = domain.timezone;
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    return orm;
  }
}
