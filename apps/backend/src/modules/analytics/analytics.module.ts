import { Module } from '@nestjs/common';
import { ANALYTICS_REPOSITORY } from './application/ports/analytics.repository.port';
import { TypeOrmAnalyticsRepository } from './infrastructure/repositories/typeorm-analytics.repository';
import { GetCompletionRateUseCase } from './application/use-cases/get-completion-rate.use-case';
import { GetPlannedVsCompletedUseCase } from './application/use-cases/get-planned-vs-completed.use-case';
import { GetRescheduledMissedRateUseCase } from './application/use-cases/get-rescheduled-missed-rate.use-case';
import { GetCalendarConflictRateUseCase } from './application/use-cases/get-calendar-conflict-rate.use-case';
import { GetPlanningRunHistoryUseCase } from './application/use-cases/get-planning-run-history.use-case';
import { AnalyticsController } from './presentation/controllers/analytics.controller';

@Module({
  controllers: [AnalyticsController],
  providers: [
    { provide: ANALYTICS_REPOSITORY, useClass: TypeOrmAnalyticsRepository },
    GetCompletionRateUseCase,
    GetPlannedVsCompletedUseCase,
    GetRescheduledMissedRateUseCase,
    GetCalendarConflictRateUseCase,
    GetPlanningRunHistoryUseCase,
  ],
})
export class AnalyticsModule {}
