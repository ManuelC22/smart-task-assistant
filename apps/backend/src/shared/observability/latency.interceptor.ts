import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request } from 'express';
import { MetricsService } from './metrics.service';

@Injectable()
export class LatencyInterceptor implements NestInterceptor {
  constructor(private readonly metrics: MetricsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<Request>();
    const routePath: string = req.path;
    const route = `${req.method} ${routePath}`;
    const start = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          this.metrics.recordLatency(route, Date.now() - start);
        },
        error: () => {
          this.metrics.recordLatency(route, Date.now() - start);
          this.metrics.increment('http_errors_total', { route });
        },
      }),
    );
  }
}
