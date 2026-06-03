export interface AuditEvent {
  event: string;
  userId?: string;
  ipAddress?: string;
  userAgent?: string;
  correlationId?: string;
  metadata?: object;
}

export interface IAuditLogger {
  log(event: AuditEvent): Promise<void>;
}

export const AUDIT_LOGGER = Symbol('IAuditLogger');
