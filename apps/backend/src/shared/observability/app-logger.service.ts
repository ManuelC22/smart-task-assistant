import { Injectable, Logger } from '@nestjs/common';

const SENSITIVE_KEYS = new Set([
  'password',
  'token',
  'accessToken',
  'refreshToken',
  'access_token',
  'refresh_token',
  'authorization',
  'googleToken',
  'google_token',
  'encryptedToken',
  'encrypted_token',
  'resetToken',
  'reset_token',
  'secret',
]);

@Injectable()
export class AppLoggerService {
  private readonly logger = new Logger('App');

  log(message: string, context?: Record<string, unknown>, correlationId?: string): void {
    this.logger.log(this.format(message, context, correlationId));
  }

  warn(message: string, context?: Record<string, unknown>, correlationId?: string): void {
    this.logger.warn(this.format(message, context, correlationId));
  }

  error(message: string, error?: unknown, correlationId?: string): void {
    const errInfo = error instanceof Error
      ? { errorMessage: error.message, errorName: error.name }
      : { error: String(error) };
    this.logger.error(this.format(message, errInfo, correlationId));
  }

  debug(message: string, context?: Record<string, unknown>, correlationId?: string): void {
    this.logger.debug(this.format(message, context, correlationId));
  }

  private format(
    message: string,
    context?: Record<string, unknown>,
    correlationId?: string,
  ): string {
    const sanitized = context ? this.sanitize(context) : {};
    if (correlationId) {
      sanitized.correlationId = correlationId;
    }
    const contextStr = Object.keys(sanitized).length > 0
      ? ` ${JSON.stringify(sanitized)}`
      : '';
    return `${message}${contextStr}`;
  }

  private sanitize(obj: Record<string, unknown>): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      if (SENSITIVE_KEYS.has(key)) {
        result[key] = '[REDACTED]';
      } else if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        result[key] = this.sanitize(value as Record<string, unknown>);
      } else {
        result[key] = value;
      }
    }
    return result;
  }
}
