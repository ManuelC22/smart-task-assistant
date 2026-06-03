import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, Length } from 'class-validator';

export class GoogleCallbackQueryDto {
  @ApiProperty({ description: 'Authorization code from Google' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ description: 'CSRF state token' })
  @IsString()
  @IsNotEmpty()
  @Length(64, 64)
  state!: string;
}

export class CalendarIntegrationResponseDto {
  @ApiProperty() integrationId!: string;
  @ApiPropertyOptional({ nullable: true }) calendarId!: string | null;
  @ApiProperty() isActive!: boolean;
  @ApiPropertyOptional({ nullable: true }) lastSyncedAt!: string | null;
}

export class SyncResponseDto {
  @ApiProperty() syncedEventsCount!: number;
  @ApiProperty() lastSyncedAt!: string;
}

export class ConnectResponseDto {
  @ApiProperty({ description: 'Google OAuth authorization URL' })
  authorizationUrl!: string;
}
