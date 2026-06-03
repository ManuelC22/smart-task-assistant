import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { PinoLogger, InjectPinoLogger } from 'nestjs-pino';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(
    @InjectPinoLogger(GlobalExceptionFilter.name)
    private readonly logger: PinoLogger,
  ) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const isProd = process.env.NODE_ENV === 'production';
    const correlationId = request.headers['x-request-id'] as string | undefined;

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof HttpException
        ? exception.message
        : isProd
          ? 'Internal server error'
          : String(exception);

    if (status >= 500) {
      this.logger.error(
        {
          event: 'unhandled_exception',
          correlationId,
          path: request.url,
          method: request.method,
          statusCode: status,
          error: isProd ? undefined : String(exception),
        },
        'Unhandled exception',
      );
    }

    response.status(status).json({
      statusCode: status,
      message,
      correlationId,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
