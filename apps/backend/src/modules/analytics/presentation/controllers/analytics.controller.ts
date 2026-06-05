import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../identity/presentation/guards/jwt-auth.guard';
import { CurrentUser } from '../../../identity/presentation/decorators/current-user.decorator';
import { GetCompletionRateUseCase } from '../../application/use-cases/get-completion-rate.use-case';
import { GetPlannedVsCompletedUseCase } from '../../application/use-cases/get-planned-vs-completed.use-case';
import { GetRescheduledMissedRateUseCase } from '../../application/use-cases/get-rescheduled-missed-rate.use-case';
import { GetCalendarConflictRateUseCase } from '../../application/use-cases/get-calendar-conflict-rate.use-case';
import { GetPlanningRunHistoryUseCase } from '../../application/use-cases/get-planning-run-history.use-case';
import { AnalyticsDateRangeDto, PlanningRunHistoryQueryDto } from '../dtos/analytics-query.dto';

interface JwtPayload {
  sub: string;
}

function resolveRange(from?: string, to?: string): { from: Date; to: Date } {
  const now = new Date();
  const defaultFrom = new Date(now.getFullYear(), now.getMonth(), 1);
  return {
    from: from ? new Date(from) : defaultFrom,
    to: to ? new Date(to) : now,
  };
}

@ApiTags('Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(
    private readonly getCompletionRate: GetCompletionRateUseCase,
    private readonly getPlannedVsCompleted: GetPlannedVsCompletedUseCase,
    private readonly getRescheduledMissedRate: GetRescheduledMissedRateUseCase,
    private readonly getCalendarConflictRate: GetCalendarConflictRateUseCase,
    private readonly getPlanningRunHistory: GetPlanningRunHistoryUseCase,
  ) {}

  @Get('summary')
  @ApiOperation({ summary: 'Get analytics summary for the authenticated user' })
  async getSummary(
    @CurrentUser() user: JwtPayload,
    @Query() query: AnalyticsDateRangeDto,
  ): Promise<object> {
    const { from, to } = resolveRange(query.from, query.to);
    const userId = user.sub;

    const [completionRate, plannedVsCompleted, rescheduledMissed, conflictRate] =
      await Promise.all([
        this.getCompletionRate.execute({ userId, from, to }),
        this.getPlannedVsCompleted.execute({ userId, from, to }),
        this.getRescheduledMissedRate.execute({ userId, from, to }),
        this.getCalendarConflictRate.execute({ userId, from, to }),
      ]);

    return {
      period: { from, to },
      completionRate: {
        overall: completionRate.overall,
        byCategory: completionRate.byCategory,
      },
      plannedVsCompleted,
      rescheduledMissedRate: rescheduledMissed,
      calendarConflictRate: conflictRate,
    };
  }

  @Get('planning-runs')
  @ApiOperation({ summary: 'Get planning run history for the authenticated user' })
  async getPlanningRuns(
    @CurrentUser() user: JwtPayload,
    @Query() query: PlanningRunHistoryQueryDto,
  ): Promise<object> {
    const result = await this.getPlanningRunHistory.execute({
      userId: user.sub,
      page: query.page ?? 1,
      limit: query.limit ?? 20,
    });
    return result;
  }
}
