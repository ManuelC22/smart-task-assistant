import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';

export function CorrelationIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const correlationId =
    (req.headers['x-request-id'] as string | undefined) ?? randomUUID();
  req.headers['x-request-id'] = correlationId;
  res.setHeader('x-request-id', correlationId);
  next();
}
