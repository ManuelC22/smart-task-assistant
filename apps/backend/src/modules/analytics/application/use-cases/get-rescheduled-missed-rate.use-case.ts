import { Inject, Injectable } from '@nestjs/common';
import { IAnalyticsRepository, ANALYTICS_REPOSITORY, RescheduledMissedRate } from '../ports/analytics.repository.port';

export interface GetRescheduledMissedRateCommand {
  userId: string;
  from: Date;
  to: Date;
}

@Injectable()
export class GetRescheduledMissedRateUseCase {
  constructor(
    @Inject(ANALYTICS_REPOSITORY)
    private readonly repo: IAnalyticsRepository,
  ) {}

  async execute(cmd: GetRescheduledMissedRateCommand): Promise<RescheduledMissedRate> {
    return this.repo.getRescheduledAndMissedRate(cmd.userId, cmd.from, cmd.to);
  }
}
