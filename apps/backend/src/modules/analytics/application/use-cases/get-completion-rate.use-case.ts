import { Inject, Injectable } from '@nestjs/common';
import { IAnalyticsRepository, ANALYTICS_REPOSITORY } from '../ports/analytics.repository.port';
import { CompletionRateResult } from '../../domain/value-objects/completion-rate.vo';

export interface GetCompletionRateCommand {
  userId: string;
  from: Date;
  to: Date;
}

@Injectable()
export class GetCompletionRateUseCase {
  constructor(
    @Inject(ANALYTICS_REPOSITORY)
    private readonly repo: IAnalyticsRepository,
  ) {}

  async execute(cmd: GetCompletionRateCommand): Promise<CompletionRateResult> {
    const rows = await this.repo.getCompletionRateByCategory(cmd.userId, cmd.from, cmd.to);
    return new CompletionRateResult(rows);
  }
}
