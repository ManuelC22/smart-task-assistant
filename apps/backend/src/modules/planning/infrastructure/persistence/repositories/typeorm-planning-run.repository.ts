import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PlanningRunOrmEntity } from '../planning-run.orm-entity';
import { IPlanningRunRepository } from '../../../domain/repositories/planning-run.repository.interface';
import { PlanningRun } from '../../../domain/entities/planning-run.entity';
import { PlanningRunMapper } from '../../mappers/planning-run.mapper';
import { PlanningRunStatus } from '../../../domain/enums/planning.enums';

@Injectable()
export class TypeOrmPlanningRunRepository implements IPlanningRunRepository {
  constructor(
    @InjectRepository(PlanningRunOrmEntity)
    private readonly repo: Repository<PlanningRunOrmEntity>,
  ) {}

  async save(run: PlanningRun): Promise<PlanningRun> {
    const ormData = PlanningRunMapper.toOrm(run);
    const saved = await this.repo.save(ormData);
    return PlanningRunMapper.toDomain(saved);
  }

  async findById(id: string): Promise<PlanningRun | null> {
    const orm = await this.repo.findOne({ where: { id } });
    return orm ? PlanningRunMapper.toDomain(orm) : null;
  }

  async findLatestByUserId(userId: string): Promise<PlanningRun | null> {
    const orm = await this.repo.findOne({
      where: { userId, status: PlanningRunStatus.COMPLETED },
      order: { createdAt: 'DESC' },
    });
    return orm ? PlanningRunMapper.toDomain(orm) : null;
  }

  async findByUserId(userId: string, limit: number, offset: number): Promise<PlanningRun[]> {
    const orms = await this.repo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
    });
    return orms.map((o) => PlanningRunMapper.toDomain(o));
  }
}
