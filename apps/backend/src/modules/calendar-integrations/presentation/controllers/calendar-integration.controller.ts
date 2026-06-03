import {
  Controller,
  Delete,
  Get,
  Post,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../identity/presentation/guards/jwt-auth.guard';
import { CurrentUser } from '../../../identity/presentation/decorators/current-user.decorator';
import { ConnectGoogleCalendarUseCase } from '../../application/use-cases/connect-google-calendar.use-case';
import { HandleGoogleCallbackUseCase, HandleGoogleCallbackResult } from '../../application/use-cases/handle-google-callback.use-case';
import { SyncGoogleCalendarUseCase } from '../../application/use-cases/sync-google-calendar.use-case';
import { DisconnectGoogleCalendarUseCase } from '../../application/use-cases/disconnect-google-calendar.use-case';
import { GoogleCallbackQueryDto, ConnectResponseDto, SyncResponseDto } from '../dtos/calendar-integration.dto';

@ApiTags('calendar')
@Controller('api/v1/calendar/google')
export class CalendarIntegrationController {
  constructor(
    private readonly connectUseCase: ConnectGoogleCalendarUseCase,
    private readonly callbackUseCase: HandleGoogleCallbackUseCase,
    private readonly syncUseCase: SyncGoogleCalendarUseCase,
    private readonly disconnectUseCase: DisconnectGoogleCalendarUseCase,
  ) {}

  @Get('connect')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get Google OAuth authorization URL' })
  async connect(@CurrentUser('sub') userId: string): Promise<ConnectResponseDto> {
    return this.connectUseCase.execute({ userId });
  }

  @Get('callback')
  @ApiOperation({ summary: 'Handle Google OAuth callback' })
  async callback(@Query() query: GoogleCallbackQueryDto): Promise<HandleGoogleCallbackResult> {
    const result = await this.callbackUseCase.execute({
      code: query.code,
      state: query.state,
    });
    return result;
  }

  @Post('sync')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sync Google Calendar events (idempotent)' })
  async sync(@CurrentUser('sub') userId: string): Promise<SyncResponseDto> {
    const result = await this.syncUseCase.execute({ userId });
    return {
      syncedEventsCount: result.syncedEventsCount,
      lastSyncedAt: result.lastSyncedAt.toISOString(),
    };
  }

  @Delete('disconnect')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Disconnect Google Calendar integration and delete tokens' })
  async disconnect(@CurrentUser('sub') userId: string): Promise<void> {
    await this.disconnectUseCase.execute({ userId });
  }
}
