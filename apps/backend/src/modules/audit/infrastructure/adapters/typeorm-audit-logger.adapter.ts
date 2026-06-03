import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { IAuditLogger, AuditEvent } from '../../../identity/application/ports/audit-logger.port';
import { AuditLogOrmEntity } from '../persistence/audit-log.orm-entity';

@Injectable()
export class TypeOrmAuditLogger implements IAuditLogger {
  constructor(
    @InjectRepository(AuditLogOrmEntity)
    private readonly repo: Repository<AuditLogOrmEntity>,
  ) {}

  async log(event: AuditEvent): Promise<void> {
    await this.repo.query(
      `INSERT INTO audit_logs
         (id, event, user_id, ip_address, user_agent, correlation_id, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        uuidv4(),
        event.event,
        event.userId ?? null,
        event.ipAddress ?? null,
        event.userAgent ?? null,
        event.correlationId ?? null,
        event.metadata ? JSON.stringify(event.metadata) : null,
      ],
    );
  }
}
