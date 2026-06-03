import {
  IsString,
  IsEnum,
  IsInt,
  Min,
  IsOptional,
  MaxLength,
  IsDateString,
  IsBoolean,
  IsObject,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TaskCategory, TaskPriority, FlexibilityLevel } from '../../domain/enums/task.enums';

export class CreateTaskDto {
  @ApiProperty()
  @IsString()
  @MaxLength(255)
  title!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string | null;

  @ApiProperty({ enum: TaskCategory })
  @IsEnum(TaskCategory)
  category!: TaskCategory;

  @ApiProperty({ enum: TaskPriority })
  @IsEnum(TaskPriority)
  priority!: TaskPriority;

  @ApiProperty({ minimum: 1, description: 'Duration in minutes' })
  @IsInt()
  @Min(1)
  estimatedDurationMinutes!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  dueDate?: string | null;

  @ApiPropertyOptional({ enum: FlexibilityLevel })
  @IsOptional()
  @IsEnum(FlexibilityLevel)
  flexibilityLevel?: FlexibilityLevel;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isRecurring?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  recurrenceRule?: object | null;
}
