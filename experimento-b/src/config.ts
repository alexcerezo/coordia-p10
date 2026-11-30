/**
 * Parámetros del patrón Secure Password Recovery (DSM).
 * Los valores no se suponen arbitrariamente: se configuran en la
 * integración (aquí se toman los orientados en el DSM como defecto).
 */

export interface RecoveryConfig {
  /** P2 · vida máxima del token en ms. */
  tokenTtlMs: number;
  /** P1 · bytes de aleatoriedad del token (>= 32 = 256 bits). */
  tokenBytes: number;
  /** P5 · máximo de solicitudes por cuenta/correo en la ventana. */
  maxRequestsPerWindow: number;
  /** P5 · tamaño de la ventana de frecuencia en ms. */
  windowMs: number;
  /** P6 · longitud mínima de la nueva contraseña. */
  minPasswordLength: number;
  /** Reloj inyectable para las pruebas (P2, P5). */
  now: () => number;
}

export const DEFAULT_CONFIG: RecoveryConfig = {
  tokenTtlMs: 15 * 60 * 1000, // 15 minutos
  tokenBytes: 32, // 256 bits
  maxRequestsPerWindow: 3,
  windowMs: 60 * 60 * 1000, // 1 hora
  minPasswordLength: 8,
  now: () => Date.now(),
};
