import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserProfileOrmEntity } from './infrastructure/persistence/user-profile.orm-entity';
import { WorkScheduleProfileOrmEntity } from './infrastructure/persistence/work-schedule-profile.orm-entity';
import { AvailabilityWindowOrmEntity } from './infrastructure/persistence/availability-window.orm-entity';
import { LifeAreaTargetsOrmEntity } from './infrastructure/persistence/life-area-targets.orm-entity';
import { TypeOrmUserProfileRepository } from './infrastructure/persistence/repositories/typeorm-user-profile.repository';
import { TypeOrmWorkScheduleProfileRepository } from './infrastructure/persistence/repositories/typeorm-work-schedule-profile.repository';
import { USER_PROFILE_REPOSITORY } from './domain/repositories/user-profile.repository.interface';
import { WORK_SCHEDULE_PROFILE_REPOSITORY } from './domain/repositories/work-schedule-profile.repository.interface';
import { GetProfileUseCase } from './application/use-cases/get-profile.use-case';
import { UpdateProfileUseCase } from './application/use-cases/update-profile.use-case';
import { UpdateLifeAreaTargetsUseCase } from './application/use-cases/update-life-area-targets.use-case';
import { SetWorkScheduleProfileUseCase } from './application/use-cases/set-work-schedule-profile.use-case';
import { UsersController } from './presentation/controllers/users.controller';
import { IdentityModule } from '../identity/identity.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserProfileOrmEntity,
      WorkScheduleProfileOrmEntity,
      AvailabilityWindowOrmEntity,
      LifeAreaTargetsOrmEntity,
    ]),
    IdentityModule,
  ],
  controllers: [UsersController],
  providers: [
    { provide: USER_PROFILE_REPOSITORY, useClass: TypeOrmUserProfileRepository },
    { provide: WORK_SCHEDULE_PROFILE_REPOSITORY, useClass: TypeOrmWorkScheduleProfileRepository },
    GetProfileUseCase,
    UpdateProfileUseCase,
    UpdateLifeAreaTargetsUseCase,
    SetWorkScheduleProfileUseCase,
  ],
  exports: [USER_PROFILE_REPOSITORY],
})
export class UsersModule {}
