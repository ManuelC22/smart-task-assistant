import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLogOrmEntity } from './infrastructure/persistence/audit-log.orm-entity';
import { TypeOrmAuditLogger } from './infrastructure/adapters/typeorm-audit-logger.adapter';
import { AUDIT_LOGGER } from '../identity/application/ports/audit-logger.port';

@Module({
  imports: [TypeOrmModule.forFeature([AuditLogOrmEntity])],
  providers: [
    { provide: AUDIT_LOGGER, useClass: TypeOrmAuditLogger },
  ],
  exports: [AUDIT_LOGGER],
})
export class AuditModule {}
