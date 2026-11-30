/**
 * Experimento A — Pruebas automatizadas del módulo de recuperación.
 * Generadas por IA junto con el código.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  registerUser,
  authenticate,
  requestRecovery,
  resetPassword,
} from "../src/password-recovery.ts";

test("un usuario registrado puede autenticarse con su contraseña", () => {
  registerUser("u1", "ana@coordia.es", "secreto123");
  assert.equal(authenticate("ana@coordia.es", "secreto123"), true);
  assert.equal(authenticate("ana@coordia.es", "otra"), false);
});

test("solicitar recuperación devuelve un token para un usuario existente", () => {
  registerUser("u2", "luis@coordia.es", "clave1234");
  const token = requestRecovery("luis@coordia.es");
  assert.ok(typeof token === "string" && token.length > 0);
});

test("solicitar recuperación para un correo inexistente lanza error", () => {
  assert.throws(() => requestRecovery("nadie@coordia.es"), /Usuario no encontrado/);
});

test("restablecer la contraseña con un token válido funciona", () => {
  registerUser("u3", "marta@coordia.es", "inicial123");
  const token = requestRecovery("marta@coordia.es");
  const ok = resetPassword(token, "nuevaClave56");
  assert.equal(ok, true);
  assert.equal(authenticate("marta@coordia.es", "nuevaClave56"), true);
  assert.equal(authenticate("marta@coordia.es", "inicial123"), false);
});

test("restablecer la contraseña con un token inválido no funciona", () => {
  registerUser("u4", "pedro@coordia.es", "pedro1234");
  const ok = resetPassword("token-falso", "otraClave78");
  assert.equal(ok, false);
  assert.equal(authenticate("pedro@coordia.es", "pedro1234"), true);
});
