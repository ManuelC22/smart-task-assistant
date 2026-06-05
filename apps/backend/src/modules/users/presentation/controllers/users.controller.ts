import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Patch,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../identity/presentation/guards/jwt-auth.guard';
import { CurrentUser } from '../../../identity/presentation/decorators/current-user.decorator';
import { GetProfileUseCase } from '../../application/use-cases/get-profile.use-case';
import { UpdateProfileUseCase } from '../../application/use-cases/update-profile.use-case';
import { UpdateLifeAreaTargetsUseCase } from '../../application/use-cases/update-life-area-targets.use-case';
import { SetWorkScheduleProfileUseCase } from '../../application/use-cases/set-work-schedule-profile.use-case';
import { UpdateProfileDto, ProfileResponseDto } from '../dtos/profile.dto';
import { UpdateLifeAreaTargetsDto } from '../dtos/life-area-targets.dto';
import {
  SetWorkScheduleProfileDto,
  WorkScheduleProfileResponseDto,
} from '../dtos/work-schedule-profile.dto';
import { UserProfile } from '../../domain/entities/user-profile.entity';
import { LifeAreaTargets } from '../../domain/value-objects/life-area-targets.vo';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users/me')
export class UsersController {
  constructor(
    @Inject(GetProfileUseCase) private readonly getProfile: GetProfileUseCase,
    @Inject(UpdateProfileUseCase) private readonly updateProfile: UpdateProfileUseCase,
    @Inject(UpdateLifeAreaTargetsUseCase)
    private readonly updateLifeAreaTargets: UpdateLifeAreaTargetsUseCase,
    @Inject(SetWorkScheduleProfileUseCase)
    private readonly setWorkScheduleProfile: SetWorkScheduleProfileUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get current user profile' })
  async getMe(@CurrentUser() user: { userId: string }): Promise<ProfileResponseDto> {
    const profile = await this.getProfile.execute(user.userId);
    return this.mapProfile(profile);
  }

  @Patch('profile')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update current user profile' })
  async patchProfile(
    @Body() dto: UpdateProfileDto,
    @CurrentUser() user: { userId: string },
  ): Promise<ProfileResponseDto> {
    const profile = await this.updateProfile.execute({
      userId: user.userId,
      ...dto,
    });
    return this.mapProfile(profile);
  }

  @Put('life-area-targets')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Set life area target percentages (must sum to 100)' })
  async putLifeAreaTargets(
    @Body() dto: UpdateLifeAreaTargetsDto,
    @CurrentUser() user: { userId: string },
  ): Promise<LifeAreaTargets> {
    return this.updateLifeAreaTargets.execute({ userId: user.userId, ...dto });
  }

  @Put('schedule-profile')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Set work schedule profile for the current user' })
  async putScheduleProfile(
    @Body() dto: SetWorkScheduleProfileDto,
    @CurrentUser() user: { userId: string },
  ): Promise<WorkScheduleProfileResponseDto> {
    return this.setWorkScheduleProfile.execute({
      userId: user.userId,
      scheduleType: dto.scheduleType,
      workDays: dto.workDays,
      workStartTime: dto.workStartTime,
      workEndTime: dto.workEndTime,
    });
  }

  private mapProfile(profile: UserProfile): ProfileResponseDto {
    return {
      id: profile.id,
      userId: profile.userId,
      fullName: profile.fullName,
      timezone: profile.timezone,
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt,
    };
  }
}
