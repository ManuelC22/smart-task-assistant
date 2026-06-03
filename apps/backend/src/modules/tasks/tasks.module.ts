import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskOrmEntity } from './infrastructure/persistence/task.orm-entity';
import { TaskScheduleBlockOrmEntity } from './infrastructure/persistence/task-schedule-block.orm-entity';
import { TypeOrmTaskRepository } from './infrastructure/persistence/repositories/typeorm-task.repository';
import { TASK_REPOSITORY } from './domain/repositories/task.repository.interface';
import { CreateTaskUseCase } from './application/use-cases/create-task.use-case';
import { ListTasksUseCase } from './application/use-cases/list-tasks.use-case';
import { GetTaskUseCase } from './application/use-cases/get-task.use-case';
import { UpdateTaskUseCase } from './application/use-cases/update-task.use-case';
import { DeleteTaskUseCase } from './application/use-cases/delete-task.use-case';
import { CompleteTaskUseCase } from './application/use-cases/complete-task.use-case';
import { PostponeTaskUseCase } from './application/use-cases/postpone-task.use-case';
import { TasksController } from './presentation/controllers/tasks.controller';
import { IdentityModule } from '../identity/identity.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([TaskOrmEntity, TaskScheduleBlockOrmEntity]),
    IdentityModule,
  ],
  controllers: [TasksController],
  providers: [
    { provide: TASK_REPOSITORY, useClass: TypeOrmTaskRepository },
    CreateTaskUseCase,
    ListTasksUseCase,
    GetTaskUseCase,
    UpdateTaskUseCase,
    DeleteTaskUseCase,
    CompleteTaskUseCase,
    PostponeTaskUseCase,
  ],
})
export class TasksModule {}
