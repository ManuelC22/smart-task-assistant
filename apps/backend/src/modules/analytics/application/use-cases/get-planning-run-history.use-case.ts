import { Inject, Injectable } from '@nestjs/common';
import { IAnalyticsRepository, ANALYTICS_REPOSITORY, PlanningRunHistoryPage } from '../ports/analytics.repository.port';

export interface GetPlanningRunHistoryCommand {
  userId: string;
  page: number;
  limit: number;
}

@Injectable()
export class GetPlanningRunHistoryUseCase {
  constructor(
    @Inject(ANALYTICS_REPOSITORY)
    private readonly repo: IAnalyticsRepository,
  ) {}

  async execute(cmd: GetPlanningRunHistoryCommand): Promise<PlanningRunHistoryPage> {
    return this.repo.getPlanningRunHistory(cmd.userId, cmd.page, cmd.limit);
  }
}
