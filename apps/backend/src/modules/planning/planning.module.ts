import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PlanningRunOrmEntity } from './infrastructure/persistence/planning-run.orm-entity';
import { TypeOrmPlanningRunRepository } from './infrastructure/persistence/repositories/typeorm-planning-run.repository';
import { CalendarBusyBlockAdapter } from './infrastructure/adapters/calendar-busy-block.adapter';
import { TypeOrmLifeAreaTargetsAdapter } from './infrastructure/adapters/life-area-targets.adapter';
import { CreatePlanningRunUseCase } from './application/use-cases/create-planning-run.use-case';
import { GetPlanningRunUseCase } from './application/use-cases/get-planning-run.use-case';
import { GetPlanningCalendarUseCase } from './application/use-cases/get-planning-calendar.use-case';
import { PlanningController } from './presentation/controllers/planning.controller';
import { PLANNING_RUN_REPOSITORY } from './domain/repositories/planning-run.repository.interface';
import { BUSY_BLOCK_PORT } from './application/ports/busy-block.port';
import { LIFE_AREA_TARGETS_PORT } from './application/ports/life-area-targets.port';
import { TASK_REPOSITORY } from '../tasks/domain/repositories/task.repository.interface';
import { TaskOrmEntity } from '../tasks/infrastructure/persistence/task.orm-entity';
import { TypeOrmTaskRepository } from '../tasks/infrastructure/persistence/repositories/typeorm-task.repository';
import { CalendarIntegrationOrmEntity } from '../calendar-integrations/infrastructure/persistence/calendar-integration.orm-entity';
import { ExternalCalendarEventOrmEntity } from '../calendar-integrations/infrastructure/persistence/external-calendar-event.orm-entity';
import { UserProfileOrmEntity } from '../users/infrastructure/persistence/user-profile.orm-entity';
import { IdentityModule } from '../identity/identity.module';

@Module({
  imports: [
    IdentityModule,
    TypeOrmModule.forFeature([
      PlanningRunOrmEntity,
      TaskOrmEntity,
      CalendarIntegrationOrmEntity,
      ExternalCalendarEventOrmEntity,
      UserProfileOrmEntity,
    ]),
  ],
  providers: [
    { provide: PLANNING_RUN_REPOSITORY, useClass: TypeOrmPlanningRunRepository },
    { provide: TASK_REPOSITORY, useClass: TypeOrmTaskRepository },
    { provide: BUSY_BLOCK_PORT, useClass: CalendarBusyBlockAdapter },
    { provide: LIFE_AREA_TARGETS_PORT, useClass: TypeOrmLifeAreaTargetsAdapter },
    CreatePlanningRunUseCase,
    GetPlanningRunUseCase,
    GetPlanningCalendarUseCase,
  ],
  controllers: [PlanningController],
})
export class PlanningModule {}
