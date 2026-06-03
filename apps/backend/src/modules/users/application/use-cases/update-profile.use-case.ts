import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { UserProfile } from '../../domain/entities/user-profile.entity';
import { IUserProfileRepository, USER_PROFILE_REPOSITORY } from '../../domain/repositories/user-profile.repository.interface';

export interface UpdateProfileInput {
  userId: string;
  fullName?: string | null;
  timezone?: string | null;
}

@Injectable()
export class UpdateProfileUseCase {
  constructor(
    @Inject(USER_PROFILE_REPOSITORY)
    private readonly profileRepo: IUserProfileRepository,
  ) {}

  async execute(input: UpdateProfileInput): Promise<UserProfile> {
    const existing = await this.profileRepo.findByUserId(input.userId);
    if (!existing) {
      throw new NotFoundException('Profile not found');
    }

    const updated = UserProfile.create({
      id: existing.id,
      userId: existing.userId,
      fullName: input.fullName !== undefined ? input.fullName : existing.fullName,
      timezone: input.timezone !== undefined ? input.timezone : existing.timezone,
      createdAt: existing.createdAt,
      updatedAt: new Date(),
    });

    await this.profileRepo.update(updated);
    return updated;
  }
}
