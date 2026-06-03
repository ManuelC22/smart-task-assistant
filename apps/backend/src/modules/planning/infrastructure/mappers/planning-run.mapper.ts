import { PlanningRun } from '../../domain/entities/planning-run.entity';
import { PlanningRunOrmEntity } from '../persistence/planning-run.orm-entity';

export class PlanningRunMapper {
  static toDomain(orm: PlanningRunOrmEntity): PlanningRun {
    return PlanningRun.create({
      id: orm.id,
      userId: orm.userId,
      ruleVersion: orm.ruleVersion,
      status: orm.status,
      scheduledSlots: orm.scheduledSlots ?? [],
      lifeAreaDeviations: orm.lifeAreaDeviations ?? {},
      conflictCount: orm.conflictCount,
      failureReason: orm.failureReason,
      completedAt: orm.completedAt,
      createdAt: orm.createdAt,
    });
  }

  static toOrm(domain: PlanningRun): Partial<PlanningRunOrmEntity> {
    return {
      id: domain.id,
      userId: domain.userId,
      ruleVersion: domain.ruleVersion,
      status: domain.status,
      scheduledSlots: domain.scheduledSlots,
      lifeAreaDeviations: domain.lifeAreaDeviations,
      conflictCount: domain.conflictCount,
      failureReason: domain.failureReason,
      completedAt: domain.completedAt,
    };
  }
}
