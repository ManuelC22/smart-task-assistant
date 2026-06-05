import { Inject, Injectable } from '@nestjs/common';
import { IAnalyticsRepository, ANALYTICS_REPOSITORY, ConflictRateResult } from '../ports/analytics.repository.port';

export interface GetCalendarConflictRateCommand {
  userId: string;
  from: Date;
  to: Date;
}

@Injectable()
export class GetCalendarConflictRateUseCase {
  constructor(
    @Inject(ANALYTICS_REPOSITORY)
    private readonly repo: IAnalyticsRepository,
  ) {}

  async execute(cmd: GetCalendarConflictRateCommand): Promise<ConflictRateResult> {
    return this.repo.getCalendarConflictRate(cmd.userId, cmd.from, cmd.to);
  }
}
