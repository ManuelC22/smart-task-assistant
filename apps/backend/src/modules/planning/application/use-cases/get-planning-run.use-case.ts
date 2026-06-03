import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PlanningRun } from '../../domain/entities/planning-run.entity';
import { IPlanningRunRepository, PLANNING_RUN_REPOSITORY } from '../../domain/repositories/planning-run.repository.interface';

export interface GetPlanningRunQuery {
  planningRunId: string;
  userId: string;
}

@Injectable()
export class GetPlanningRunUseCase {
  constructor(
    @Inject(PLANNING_RUN_REPOSITORY)
    private readonly planningRunRepository: IPlanningRunRepository,
  ) {}

  async execute(query: GetPlanningRunQuery): Promise<PlanningRun> {
    const run = await this.planningRunRepository.findById(query.planningRunId);
    if (!run) {
      throw new NotFoundException('Planning run not found');
    }
    if (!run.isOwnedBy(query.userId)) {
      throw new ForbiddenException('Access denied');
    }
    return run;
  }
}
