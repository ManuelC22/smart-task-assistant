import {
  IsEnum,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { WorkScheduleType, WORK_SCHEDULE_TYPES } from '../../domain/entities/work-schedule-profile.entity';

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

export class SetWorkScheduleProfileDto {
  @ApiProperty({
    enum: WORK_SCHEDULE_TYPES,
    example: 'standard_9_5',
    description: 'Work schedule type',
  })
  @IsEnum(WORK_SCHEDULE_TYPES)
  scheduleType!: WorkScheduleType;

  @ApiPropertyOptional({
    type: [Number],
    example: [1, 2, 3, 4, 5],
    description: 'Work days as ISO day-of-week numbers (1=Monday … 7=Sunday)',
  })
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(7, { each: true })
  workDays?: number[] | null;

  @ApiPropertyOptional({ example: '09:00', description: 'Work start time (HH:MM)' })
  @IsOptional()
  @IsString()
  @Matches(TIME_REGEX, { message: 'workStartTime must be in HH:MM or HH:MM:SS format' })
  workStartTime?: string | null;

  @ApiPropertyOptional({ example: '17:00', description: 'Work end time (HH:MM)' })
  @IsOptional()
  @IsString()
  @Matches(TIME_REGEX, { message: 'workEndTime must be in HH:MM or HH:MM:SS format' })
  workEndTime?: string | null;
}

export class WorkScheduleProfileResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  userProfileId!: string;

  @ApiProperty({ enum: WORK_SCHEDULE_TYPES })
  scheduleType!: WorkScheduleType;

  @ApiProperty({ type: [Number], nullable: true })
  workDays!: number[] | null;

  @ApiProperty({ nullable: true })
  workStartTime!: string | null;

  @ApiProperty({ nullable: true })
  workEndTime!: string | null;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
