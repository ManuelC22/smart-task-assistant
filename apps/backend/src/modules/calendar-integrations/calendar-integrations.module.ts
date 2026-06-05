import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CalendarIntegrationOrmEntity } from './infrastructure/persistence/calendar-integration.orm-entity';
import { ExternalCalendarEventOrmEntity } from './infrastructure/persistence/external-calendar-event.orm-entity';
import { TypeOrmCalendarIntegrationRepository } from './infrastructure/persistence/repositories/typeorm-calendar-integration.repository';
import { GoogleCalendarAdapter } from './infrastructure/adapters/google-calendar.adapter';
import { AesTokenEncryptionAdapter } from './infrastructure/adapters/aes-token-encryption.adapter';
import { InMemoryOAuthStateAdapter } from './infrastructure/adapters/in-memory-oauth-state.adapter';
import { TypeOrmCalendarTokenStoreAdapter } from './infrastructure/adapters/typeorm-calendar-token-store.adapter';
import { ConnectGoogleCalendarUseCase } from './application/use-cases/connect-google-calendar.use-case';
import { HandleGoogleCallbackUseCase } from './application/use-cases/handle-google-callback.use-case';
import { SyncGoogleCalendarUseCase } from './application/use-cases/sync-google-calendar.use-case';
import { DisconnectGoogleCalendarUseCase } from './application/use-cases/disconnect-google-calendar.use-case';
import { CalendarIntegrationController } from './presentation/controllers/calendar-integration.controller';
import { CALENDAR_INTEGRATION_REPOSITORY } from './domain/repositories/calendar-integration.repository.interface';
import { GOOGLE_CALENDAR_PORT } from './application/ports/google-calendar.port';
import { TOKEN_ENCRYPTION_PORT } from './application/ports/token-encryption.port';
import { OAUTH_STATE_PORT } from './application/ports/oauth-state.port';
import { CALENDAR_TOKEN_STORE_PORT } from './application/ports/calendar-token-store.port';
import { IdentityModule } from '../identity/identity.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [
    AuditModule,
    IdentityModule,
    TypeOrmModule.forFeature([
      CalendarIntegrationOrmEntity,
      ExternalCalendarEventOrmEntity,
    ]),
  ],
  providers: [
    { provide: CALENDAR_INTEGRATION_REPOSITORY, useClass: TypeOrmCalendarIntegrationRepository },
    { provide: GOOGLE_CALENDAR_PORT, useClass: GoogleCalendarAdapter },
    { provide: TOKEN_ENCRYPTION_PORT, useClass: AesTokenEncryptionAdapter },
    { provide: OAUTH_STATE_PORT, useClass: InMemoryOAuthStateAdapter },
    { provide: CALENDAR_TOKEN_STORE_PORT, useClass: TypeOrmCalendarTokenStoreAdapter },
    ConnectGoogleCalendarUseCase,
    HandleGoogleCallbackUseCase,
    SyncGoogleCalendarUseCase,
    DisconnectGoogleCalendarUseCase,
  ],
  controllers: [CalendarIntegrationController],
  exports: [CALENDAR_INTEGRATION_REPOSITORY, TOKEN_ENCRYPTION_PORT],
})
export class CalendarIntegrationsModule {}
