import { ApiProperty } from '@nestjs/swagger';

export class ScheduledSlotDto {
  @ApiProperty() taskId!: string;
  @ApiProperty() startsAt!: string;
  @ApiProperty() endsAt!: string;
  @ApiProperty() priorityScore!: number;
  @ApiProperty() conflictDetected!: boolean;
}

export class PlanningRunResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() userId!: string;
  @ApiProperty() ruleVersion!: string;
  @ApiProperty() status!: string;
  @ApiProperty({ type: [ScheduledSlotDto] }) scheduledSlots!: ScheduledSlotDto[];
  @ApiProperty() lifeAreaDeviations!: Record<string, number>;
  @ApiProperty() conflictCount!: number;
  @ApiProperty({ nullable: true }) failureReason!: string | null;
  @ApiProperty({ nullable: true }) completedAt!: string | null;
  @ApiProperty() createdAt!: string;
}

export class CreatePlanningRunResponseDto {
  @ApiProperty() planningRunId!: string;
  @ApiProperty() scheduledCount!: number;
  @ApiProperty() conflictCount!: number;
  @ApiProperty() lifeAreaDeviations!: Record<string, number>;
}
