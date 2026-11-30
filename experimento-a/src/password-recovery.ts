/**
 * Experimento A — Módulo de recuperación de contraseña para COORDIA.
 * Generado por IA a partir de instrucciones textuales únicamente.
 *
 * Generado con Node.js + TypeScript sin dependencias externas.
 */

import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { sendRecoveryEmail } from "./email-sender.ts";

export interface User {
  id: string;
  email: string;
  passwordHash: Buffer;
  recoveryToken: string | null;
}

const users: Map<string, User> = new Map();

export function hashPassword(password: string): Buffer {
  return scryptSync(password, "coordia-salt", 32);
}

export function registerUser(id: string, email: string, password: string): User {
  const user: User = {
    id,
    email,
    passwordHash: hashPassword(password),
    recoveryToken: null,
  };
  users.set(email, user);
  return user;
}

export function authenticate(email: string, password: string): boolean {
  const user = users.get(email);
  if (!user) return false;
  return timingSafeEqual(user.passwordHash, hashPassword(password));
}

/**
 * Solicita la recuperación de contraseña.
 * Devuelve el token generado para el usuario indicado.
 */
export function requestRecovery(email: string): string {
  const user = users.get(email);
  if (!user) {
    throw new Error("Usuario no encontrado");
  }
  const token = randomBytes(16).toString("hex");
  user.recoveryToken = token;
  sendRecoveryEmail(email, token);
  return token;
}

/**
 * Restablece la contraseña del usuario usando su token de recuperación.
 * Devuelve true si se cambió correctamente.
 */
export function resetPassword(token: string, newPassword: string): boolean {
  for (const user of users.values()) {
    if (user.recoveryToken === token) {
      user.passwordHash = hashPassword(newPassword);
      return true;
    }
  }
  return false;
}
