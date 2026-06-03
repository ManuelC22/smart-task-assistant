import { User } from '../entities/user.entity';

export interface UserProfileData {
  fullName?: string | null;
}

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findByPasswordResetToken(tokenHash: string): Promise<User | null>;
  save(user: User, profileData?: UserProfileData): Promise<void>;
  update(user: User): Promise<void>;
}

export const USER_REPOSITORY = Symbol('IUserRepository');
