import { Inject, Injectable } from '@nestjs/common';
import { IAnalyticsRepository, ANALYTICS_REPOSITORY, PlannedVsCompletedRow } from '../ports/analytics.repository.port';

export interface GetPlannedVsCompletedCommand {
  userId: string;
  from: Date;
  to: Date;
}

@Injectable()
export class GetPlannedVsCompletedUseCase {
  constructor(
    @Inject(ANALYTICS_REPOSITORY)
    private readonly repo: IAnalyticsRepository,
  ) {}

  async execute(cmd: GetPlannedVsCompletedCommand): Promise<PlannedVsCompletedRow[]> {
    return this.repo.getPlannedVsCompleted(cmd.userId, cmd.from, cmd.to);
  }
}
