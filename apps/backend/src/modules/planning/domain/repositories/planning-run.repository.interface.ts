import { PlanningRun } from '../entities/planning-run.entity';

export interface IPlanningRunRepository {
  save(run: PlanningRun): Promise<PlanningRun>;
  findById(id: string): Promise<PlanningRun | null>;
  findLatestByUserId(userId: string): Promise<PlanningRun | null>;
  findByUserId(userId: string, limit: number, offset: number): Promise<PlanningRun[]>;
}

export const PLANNING_RUN_REPOSITORY = Symbol('IPlanningRunRepository');
