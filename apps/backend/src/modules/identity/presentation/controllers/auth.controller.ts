import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';
import { RegisterUseCase } from '../../application/use-cases/register.use-case';
import { LoginUseCase } from '../../application/use-cases/login.use-case';
import { RefreshTokenUseCase } from '../../application/use-cases/refresh-token.use-case';
import { LogoutUseCase } from '../../application/use-cases/logout.use-case';
import { RequestPasswordRecoveryUseCase } from '../../application/use-cases/request-password-recovery.use-case';
import { ConfirmPasswordRecoveryUseCase } from '../../application/use-cases/confirm-password-recovery.use-case';
import { RegisterDto, RegisterResponseDto } from '../dtos/register.dto';
import { LoginDto, LoginResponseDto } from '../dtos/login.dto';
import { RefreshDto, RefreshResponseDto } from '../dtos/refresh.dto';
import { LogoutDto } from '../dtos/logout.dto';
import { RequestPasswordRecoveryDto, ConfirmPasswordRecoveryDto } from '../dtos/password-recovery.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CurrentUser } from '../decorators/current-user.decorator';
import { IUserProfileRepository, USER_PROFILE_REPOSITORY } from '../../../users/domain/repositories/user-profile.repository.interface';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    @Inject(RegisterUseCase) private readonly registerUseCase: RegisterUseCase,
    @Inject(LoginUseCase) private readonly loginUseCase: LoginUseCase,
    @Inject(RefreshTokenUseCase) private readonly refreshTokenUseCase: RefreshTokenUseCase,
    @Inject(LogoutUseCase) private readonly logoutUseCase: LogoutUseCase,
    @Inject(RequestPasswordRecoveryUseCase)
    private readonly requestRecoveryUseCase: RequestPasswordRecoveryUseCase,
    @Inject(ConfirmPasswordRecoveryUseCase)
    private readonly confirmRecoveryUseCase: ConfirmPasswordRecoveryUseCase,
    @Inject(USER_PROFILE_REPOSITORY)
    private readonly userProfileRepo: IUserProfileRepository,
  ) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ auth: { limit: 3, ttl: 60_000 } })
  @ApiOperation({ summary: 'Register a new user' })
  async register(@Body() dto: RegisterDto, @Req() req: Request): Promise<RegisterResponseDto> {
    const resolvedName = (dto.name ?? dto.fullName ?? '').trim() || null;
    return this.registerUseCase.execute({
      email: dto.email,
      password: dto.password,
      fullName: resolvedName,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      correlationId: req.headers['x-request-id'] as string | undefined,
    });
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ auth: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Authenticate and receive tokens' })
  async login(@Body() dto: LoginDto, @Req() req: Request): Promise<LoginResponseDto> {
    const result = await this.loginUseCase.execute({
      email: dto.email,
      password: dto.password,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      correlationId: req.headers['x-request-id'] as string | undefined,
    });

    const profile = await this.userProfileRepo.findByUserId(result.userId);

    return {
      accessToken: result.accessToken,
      user: {
        id: result.userId,
        email: result.email,
        name: profile?.fullName ?? null,
        onboardingCompleted: profile?.fullName != null,
      },
    };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Throttle({ auth: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Rotate refresh token and get new access token' })
  async refresh(@Body() dto: RefreshDto, @Req() req: Request): Promise<RefreshResponseDto> {
    const result = await this.refreshTokenUseCase.execute({
      refreshToken: dto.refreshToken,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      correlationId: req.headers['x-request-id'] as string | undefined,
    });
    return { accessToken: result.accessToken };
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke refresh token and logout' })
  async logout(
    @Body() dto: LogoutDto,
    @CurrentUser() user: { userId: string },
    @Req() req: Request,
  ): Promise<void> {
    await this.logoutUseCase.execute({
      refreshToken: dto.refreshToken,
      userId: user.userId,
      ipAddress: req.ip,
      correlationId: req.headers['x-request-id'] as string | undefined,
    });
  }

  @Post('password-recovery/request')
  @HttpCode(HttpStatus.OK)
  @Throttle({ auth: { limit: 3, ttl: 60_000 } })
  @ApiOperation({ summary: 'Request password recovery email' })
  async requestRecovery(
    @Body() dto: RequestPasswordRecoveryDto,
    @Req() req: Request,
  ): Promise<{ message: string; resetToken?: string }> {
    const result = await this.requestRecoveryUseCase.execute({
      email: dto.email,
      ipAddress: req.ip,
      correlationId: req.headers['x-request-id'] as string | undefined,
    });
    return { message: 'If the email exists, a recovery link has been sent.', ...result };
  }

  @Post('password-recovery/confirm')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Throttle({ auth: { limit: 3, ttl: 60_000 } })
  @ApiOperation({ summary: 'Confirm password reset with token' })
  async confirmRecovery(
    @Body() dto: ConfirmPasswordRecoveryDto,
    @Req() req: Request,
  ): Promise<void> {
    await this.confirmRecoveryUseCase.execute({
      token: dto.token,
      newPassword: dto.newPassword,
      ipAddress: req.ip,
      correlationId: req.headers['x-request-id'] as string | undefined,
    });
  }
}
