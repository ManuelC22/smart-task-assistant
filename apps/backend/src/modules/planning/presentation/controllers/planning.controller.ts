import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../identity/presentation/guards/jwt-auth.guard';
import { CurrentUser } from '../../../identity/presentation/decorators/current-user.decorator';
import { CreatePlanningRunUseCase } from '../../application/use-cases/create-planning-run.use-case';
import { GetPlanningRunUseCase } from '../../application/use-cases/get-planning-run.use-case';
import { GetPlanningCalendarUseCase, PlanningCalendarResult } from '../../application/use-cases/get-planning-calendar.use-case';
import { CreatePlanningRunDto } from '../dtos/create-planning-run.dto';
import { CreatePlanningRunResponseDto, PlanningRunResponseDto } from '../dtos/planning-run-response.dto';
import { PlanningRun } from '../../domain/entities/planning-run.entity';

@ApiTags('planning')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/planning')
export class PlanningController {
  constructor(
    private readonly createPlanningRunUseCase: CreatePlanningRunUseCase,
    private readonly getPlanningRunUseCase: GetPlanningRunUseCase,
    private readonly getPlanningCalendarUseCase: GetPlanningCalendarUseCase,
  ) {}

  @Post('runs')
  @ApiOperation({ summary: 'Trigger a new planning run' })
  async createRun(
    @CurrentUser('sub') userId: string,
    @Body() dto: CreatePlanningRunDto,
  ): Promise<CreatePlanningRunResponseDto> {
    return this.createPlanningRunUseCase.execute({
      userId,
      horizonDays: dto.horizonDays,
    });
  }

  @Get('runs/:id')
  @ApiOperation({ summary: 'Get a planning run by ID' })
  async getRun(
    @CurrentUser('sub') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<PlanningRunResponseDto> {
    const run = await this.getPlanningRunUseCase.execute({ planningRunId: id, userId });
    return this.mapToResponse(run);
  }

  @Get('calendar')
  @ApiOperation({ summary: 'Get the latest planned calendar view' })
  async getCalendar(@CurrentUser('sub') userId: string): Promise<PlanningCalendarResult> {
    return this.getPlanningCalendarUseCase.execute({ userId });
  }

  private mapToResponse(run: PlanningRun): PlanningRunResponseDto {
    return {
      id: run.id,
      userId: run.userId,
      ruleVersion: run.ruleVersion,
      status: run.status,
      scheduledSlots: run.scheduledSlots.map((s) => ({
        taskId: s.taskId,
        startsAt: s.startsAt.toISOString(),
        endsAt: s.endsAt.toISOString(),
        priorityScore: s.priorityScore,
        conflictDetected: s.conflictDetected,
      })),
      lifeAreaDeviations: run.lifeAreaDeviations,
      conflictCount: run.conflictCount,
      failureReason: run.failureReason,
      completedAt: run.completedAt?.toISOString() ?? null,
      createdAt: run.createdAt.toISOString(),
    };
  }
}
