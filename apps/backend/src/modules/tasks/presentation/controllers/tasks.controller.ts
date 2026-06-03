import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../identity/presentation/guards/jwt-auth.guard';
import { CurrentUser } from '../../../identity/presentation/decorators/current-user.decorator';
import { CreateTaskUseCase } from '../../application/use-cases/create-task.use-case';
import { ListTasksUseCase } from '../../application/use-cases/list-tasks.use-case';
import { GetTaskUseCase } from '../../application/use-cases/get-task.use-case';
import { UpdateTaskUseCase } from '../../application/use-cases/update-task.use-case';
import { DeleteTaskUseCase } from '../../application/use-cases/delete-task.use-case';
import { CompleteTaskUseCase } from '../../application/use-cases/complete-task.use-case';
import { PostponeTaskUseCase } from '../../application/use-cases/postpone-task.use-case';
import { CreateTaskDto } from '../dtos/create-task.dto';
import { UpdateTaskDto } from '../dtos/update-task.dto';
import { ListTasksQueryDto } from '../dtos/list-tasks-query.dto';
import { PostponeTaskDto } from '../dtos/postpone-task.dto';
import { Task } from '../../domain/entities/task.entity';
import { PaginatedResult } from '../../domain/repositories/task.repository.interface';

@ApiTags('tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(
    @Inject(CreateTaskUseCase) private readonly createTask: CreateTaskUseCase,
    @Inject(ListTasksUseCase) private readonly listTasks: ListTasksUseCase,
    @Inject(GetTaskUseCase) private readonly getTask: GetTaskUseCase,
    @Inject(UpdateTaskUseCase) private readonly updateTask: UpdateTaskUseCase,
    @Inject(DeleteTaskUseCase) private readonly deleteTask: DeleteTaskUseCase,
    @Inject(CompleteTaskUseCase) private readonly completeTask: CompleteTaskUseCase,
    @Inject(PostponeTaskUseCase) private readonly postponeTask: PostponeTaskUseCase,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a task' })
  async create(
    @Body() dto: CreateTaskDto,
    @CurrentUser() user: { userId: string },
  ): Promise<Task> {
    return this.createTask.execute({
      userId: user.userId,
      title: dto.title,
      description: dto.description,
      category: dto.category,
      priority: dto.priority,
      estimatedDurationMinutes: dto.estimatedDurationMinutes,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
      flexibilityLevel: dto.flexibilityLevel,
      isRecurring: dto.isRecurring,
      recurrenceRule: dto.recurrenceRule,
    });
  }

  @Get()
  @ApiOperation({ summary: 'List tasks with optional filters' })
  async list(
    @Query() query: ListTasksQueryDto,
    @CurrentUser() user: { userId: string },
  ): Promise<PaginatedResult<Task>> {
    return this.listTasks.execute({
      userId: user.userId,
      status: query.status,
      category: query.category,
      priority: query.priority,
      dueBefore: query.dueBefore ? new Date(query.dueBefore) : undefined,
      dueAfter: query.dueAfter ? new Date(query.dueAfter) : undefined,
      page: query.page,
      limit: query.limit,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a task by ID' })
  async getOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: { userId: string },
  ): Promise<Task> {
    return this.getTask.execute(id, user.userId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a task' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTaskDto,
    @CurrentUser() user: { userId: string },
  ): Promise<Task> {
    return this.updateTask.execute({
      taskId: id,
      userId: user.userId,
      title: dto.title,
      description: dto.description,
      category: dto.category,
      priority: dto.priority,
      estimatedDurationMinutes: dto.estimatedDurationMinutes,
      dueDate: dto.dueDate !== undefined ? (dto.dueDate ? new Date(dto.dueDate) : null) : undefined,
      flexibilityLevel: dto.flexibilityLevel,
    });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Soft-delete a task' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: { userId: string },
  ): Promise<void> {
    await this.deleteTask.execute(id, user.userId);
  }

  @Post(':id/complete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark task as completed' })
  async complete(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: { userId: string },
  ): Promise<Task> {
    return this.completeTask.execute(id, user.userId);
  }

  @Post(':id/postpone')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Postpone a task' })
  async postpone(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: PostponeTaskDto,
    @CurrentUser() user: { userId: string },
  ): Promise<Task> {
    return this.postponeTask.execute({
      taskId: id,
      userId: user.userId,
      reason: dto.reason,
      newDueDate: dto.newDueDate ? new Date(dto.newDueDate) : undefined,
    });
  }
}
