import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePlanningRunDto {
  @ApiPropertyOptional({ description: 'Planning horizon in days (1-30)', default: 7 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(30)
  horizonDays = 7;
}
