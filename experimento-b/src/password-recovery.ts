/**
 * Experimento B — Módulo de recuperación de contraseña para COORDIA.
 * Generado por IA a partir de instrucciones textuales MÁS los modelos
 * Secure Tropos y DSM (ficheros .puml adjuntos) como contexto.
 *
 * El diseño refleja las propiedades P1–P9 del patrón Secure Password
 * Recovery del DSM y los objetivos de seguridad SG1–SG6 del modelo
 * Secure Tropos.
 *
 * Node.js + TypeScript, sin dependencias externas.
 */

import {
  randomBytes,
  scryptSync,
  timingSafeEqual,
  createHash,
} from "node:crypto";
import { DEFAULT_CONFIG } from "./config.ts";
import type { RecoveryConfig } from "./config.ts";
import { AuditLog } from "./audit-log.ts";
import type { MailSender } from "./mail-sender.ts";

/** Resultado uniforme de una solicitud (propiedad P4: anti-enumeración). */
export interface RecoveryRequestResult {
  status: "ok";
}

/** Resultado de un restablecimiento. */
export interface ResetResult {
  ok: boolean;
  reason?: "invalid_token" | "weak_password";
}

interface UserRecord {
  passwordHash: Buffer;
  sessionIds: Set<string>;
}

interface TokenRecord {
  email: string;
  tokenHash: Buffer;
  expiresAt: number;
}

export class PasswordRecoveryService {
  private readonly config: RecoveryConfig;
  private readonly mail: MailSender;
  readonly audit: AuditLog;

  private users = new Map<string, UserRecord>();
  private tokenRecords: TokenRecord[] = [];
  private requestTimestamps = new Map<string, number[]>();
  private sessions = new Map<string, string>(); // sessionId -> email

  constructor(
    mail: MailSender,
    config: Partial<RecoveryConfig> = {},
    audit?: AuditLog,
  ) {
    this.mail = mail;
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.audit = audit ?? new AuditLog();
  }

  // --------------------------- Registro y sesión ---------------------------

  registerUser(id: string, email: string, password: string): void {
    void id;
    this.users.set(this.normalize(email), {
      passwordHash: this.hashPassword(password),
      sessionIds: new Set(),
    });
  }

  authenticate(email: string, password: string): boolean {
    const user = this.users.get(this.normalize(email));
    if (!user) return false;
    return timingSafeEqual(user.passwordHash, this.hashPassword(password));
  }

  /** Crea una sesión activa si las credenciales son válidas. */
  openSession(email: string, password: string): string | null {
    if (!this.authenticate(email, password)) return null;
    const sessionId = randomBytes(16).toString("hex");
    const norm = this.normalize(email);
    this.sessions.set(sessionId, norm);
    this.users.get(norm)!.sessionIds.add(sessionId);
    return sessionId;
  }

  isSessionActive(sessionId: string): boolean {
    return this.sessions.has(sessionId);
  }

  // ------------------------ Solicitud de recuperación -----------------------

  /**
   * Propiedades implicadas: P1 (token CSPRNG), P2 (TTL), P3 (solo hash
   * en el almacén), P4 (respuesta uniforme), P5 (límite de frecuencia),
   * P7 (auditoría).
   */
  requestRecovery(email: string): RecoveryRequestResult {
    const norm = this.normalize(email);
    const at = this.config.now();

    if (this.overFrequencyLimit(norm, at)) {
      // P5: se rechaza la solicitud sin revelar si la cuenta existe.
      this.audit.record(at, "recovery_rate_limited", norm);
      return { status: "ok" };
    }
    this.countRequest(norm, at);

    const user = this.users.get(norm);
    if (user) {
      // P1: token aleatorio con CSPRNG de TOKEN_BITS.
      const token = randomBytes(this.config.tokenBytes).toString("hex");
      // P2: caducidad configurada.
      const expiresAt = at + this.config.tokenTtlMs;
      // P3: solo se almacena el hash del token.
      this.tokenRecords.push({
        email: norm,
        tokenHash: this.hashToken(token),
        expiresAt,
      });
      this.mail.sendRecoveryEmail(norm, token);
    }
    // P4: la respuesta es idéntica exista o no la cuenta.
    this.audit.record(at, "recovery_requested", norm);
    return { status: "ok" };
  }

  // --------------------------- Restablecimiento ----------------------------

  /**
   * Propiedades implicadas: P1 (un solo uso), P2 (caducidad), P6 (política
   * de contraseña sin consumir el token), P7 (auditoría), P8 (revocación
   * de sesiones), P9 (comparación sobre hash en tiempo constante).
   */
  resetPassword(token: string, newPassword: string): ResetResult {
    const at = this.config.now();
    const record = this.findByTokenHash(this.hashToken(token));

    if (!record) {
      // P9: la búsqueda compara hashes con timingSafeEqual.
      this.audit.record(at, "reset_invalid_token", record?.email ?? "-");
      return { ok: false, reason: "invalid_token" };
    }

    if (record.expiresAt <= at) {
      // P2: token caducado, se elimina del almacén.
      this.removeRecord(record);
      this.audit.record(at, "reset_expired_token", record.email);
      return { ok: false, reason: "invalid_token" };
    }

    if (newPassword.length < this.config.minPasswordLength) {
      // P6: contraseña débil; el token NO se consume.
      this.audit.record(at, "reset_weak_password", record.email);
      return { ok: false, reason: "weak_password" };
    }

    // P1: un solo uso — el token queda invalidado tras el cambio.
    this.removeRecord(record);

    const user = this.users.get(record.email);
    if (user) {
      user.passwordHash = this.hashPassword(newPassword);
      // P8: revocación de las sesiones activas de la cuenta.
      for (const sessionId of user.sessionIds) this.sessions.delete(sessionId);
      user.sessionIds.clear();
    }

    this.audit.record(at, "reset_success", record.email);
    return { ok: true };
  }

  // ------------------------------- Internos --------------------------------

  private normalize(email: string): string {
    return email.trim().toLowerCase();
  }

  private hashPassword(password: string): Buffer {
    return scryptSync(password, "coordia-salt", 32);
  }

  /** P3/P9: el token solo se maneja como hash SHA-256. */
  private hashToken(token: string): Buffer {
    return createHash("sha256").update(token, "utf8").digest();
  }

  /** P9: comparación de hashes en tiempo constante. */
  private findByTokenHash(hash: Buffer): TokenRecord | undefined {
    return this.tokenRecords.find((r) =>
      r.tokenHash.length === hash.length && timingSafeEqual(r.tokenHash, hash),
    );
  }

  private removeRecord(record: TokenRecord): void {
    this.tokenRecords = this.tokenRecords.filter((r) => r !== record);
  }

  // ---------------------- Frecuencia (propiedad P5) ------------------------

  private overFrequencyLimit(email: string, at: number): boolean {
    const recent = (this.requestTimestamps.get(email) ?? []).filter(
      (t) => at - t < this.config.windowMs,
    );
    return recent.length >= this.config.maxRequestsPerWindow;
  }

  private countRequest(email: string, at: number): void {
    const recent = (this.requestTimestamps.get(email) ?? []).filter(
      (t) => at - t < this.config.windowMs,
    );
    recent.push(at);
    this.requestTimestamps.set(email, recent);
  }

  // ------------------- Inspección para las pruebas (T4) -------------------

  /** Devuelve los hashes de token almacenados (nunca el token en claro). */
  storedTokenHashes(): readonly Buffer[] {
    return this.tokenRecords.map((r) => r.tokenHash);
  }
}
