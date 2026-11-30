/**
 * Registro de auditoría de seguridad (propiedad P7 del DSM).
 * Nunca almacena el token, ni en claro ni su hash.
 */

export type AuditEventType =
  | "recovery_requested"
  | "recovery_rate_limited"
  | "reset_success"
  | "reset_invalid_token"
  | "reset_expired_token"
  | "reset_weak_password";

export interface AuditEvent {
  at: number;
  type: AuditEventType;
  email: string;
}

export class AuditLog {
  private events: AuditEvent[] = [];

  record(at: number, type: AuditEventType, email: string): void {
    this.events.push({ at, type, email });
  }

  all(): readonly AuditEvent[] {
    return this.events;
  }

  ofTypes(...types: AuditEventType[]): AuditEvent[] {
    return this.events.filter((e) => types.includes(e.type));
  }
}
