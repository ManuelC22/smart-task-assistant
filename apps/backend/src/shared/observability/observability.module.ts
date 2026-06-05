import { Global, Module } from '@nestjs/common';
import { MetricsService } from './metrics.service';
import { AppLoggerService } from './app-logger.service';
import { LatencyInterceptor } from './latency.interceptor';

@Global()
@Module({
  providers: [MetricsService, AppLoggerService, LatencyInterceptor],
  exports: [MetricsService, AppLoggerService, LatencyInterceptor],
})
export class ObservabilityModule {}
