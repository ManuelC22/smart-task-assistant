import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';

import { UserOrmEntity } from './infrastructure/persistence/user.orm-entity';
import { RefreshTokenOrmEntity } from './infrastructure/persistence/refresh-token.orm-entity';
import { UserProfileOrmEntity } from '../users/infrastructure/persistence/user-profile.orm-entity';

import { TypeOrmUserRepository } from './infrastructure/persistence/repositories/typeorm-user.repository';
import { TypeOrmRefreshTokenRepository } from './infrastructure/persistence/repositories/typeorm-refresh-token.repository';
import { Argon2PasswordHasher } from './infrastructure/adapters/argon2-password-hasher.adapter';
import { JwtTokenService } from './infrastructure/adapters/jwt-token.service';
import { TypeOrmUserProfileRepository } from '../users/infrastructure/persistence/repositories/typeorm-user-profile.repository';

import { USER_REPOSITORY } from './domain/repositories/user.repository.interface';
import { REFRESH_TOKEN_REPOSITORY } from './domain/repositories/refresh-token.repository.interface';
import { PASSWORD_HASHER } from './application/ports/password-hasher.port';
import { TOKEN_SERVICE } from './application/ports/token-service.port';
import { USER_PROFILE_REPOSITORY } from '../users/domain/repositories/user-profile.repository.interface';

import { RegisterUseCase } from './application/use-cases/register.use-case';
import { LoginUseCase } from './application/use-cases/login.use-case';
import { RefreshTokenUseCase } from './application/use-cases/refresh-token.use-case';
import { LogoutUseCase } from './application/use-cases/logout.use-case';
import { RequestPasswordRecoveryUseCase } from './application/use-cases/request-password-recovery.use-case';
import { ConfirmPasswordRecoveryUseCase } from './application/use-cases/confirm-password-recovery.use-case';

import { AuthController } from './presentation/controllers/auth.controller';
import { JwtAuthGuard } from './presentation/guards/jwt-auth.guard';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserOrmEntity, RefreshTokenOrmEntity, UserProfileOrmEntity]),
    JwtModule.register({}),
    AuditModule,
  ],
  controllers: [AuthController],
  providers: [
    { provide: USER_REPOSITORY, useClass: TypeOrmUserRepository },
    { provide: REFRESH_TOKEN_REPOSITORY, useClass: TypeOrmRefreshTokenRepository },
    { provide: PASSWORD_HASHER, useClass: Argon2PasswordHasher },
    { provide: TOKEN_SERVICE, useClass: JwtTokenService },
    { provide: USER_PROFILE_REPOSITORY, useClass: TypeOrmUserProfileRepository },

    RegisterUseCase,
    LoginUseCase,
    RefreshTokenUseCase,
    LogoutUseCase,
    RequestPasswordRecoveryUseCase,
    ConfirmPasswordRecoveryUseCase,

    JwtAuthGuard,
  ],
  exports: [TOKEN_SERVICE, JwtAuthGuard, USER_REPOSITORY],
})
export class IdentityModule {}
