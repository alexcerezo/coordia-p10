/**
 * Experimento B — Pruebas de las propiedades del patrón Secure Password
 * Recovery (DSM). Cada prueba T1–T12 verifica una propiedad P1–P9,
 * incluyendo los casos de incumplimiento.
 */

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { PasswordRecoveryService } from "../src/password-recovery.ts";
import { RecordingMailSender } from "../src/mail-sender.ts";
import { createHash } from "node:crypto";

let mail: RecordingMailSender;
let fakeNow: { t: number };

function newService(overrides: object = {}) {
  fakeNow = { t: 1_000_000 };
  const service = new PasswordRecoveryService(mail, {
    tokenTtlMs: 15 * 60 * 1000,
    tokenBytes: 32,
    maxRequestsPerWindow: 3,
    windowMs: 60 * 60 * 1000,
    minPasswordLength: 8,
    now: () => fakeNow.t,
    ...overrides,
  });
  service.registerUser("u1", "ana@coordia.es", "secreto123");
  return service;
}

beforeEach(() => {
  mail = new RecordingMailSender();
});

// ------------------------------- P1 · T1 ------------------------------------
test("T1 (P1): un token válido restablece una vez y queda invalidado al reutilizarse", () => {
  const svc = newService();
  svc.requestRecovery("ana@coordia.es");
  const token = mail.sent[0].token;

  const first = svc.resetPassword(token, "nuevaClave90");
  assert.equal(first.ok, true);
  assert.equal(svc.authenticate("ana@coordia.es", "nuevaClave90"), true);

  // Reutilizar el mismo token: rechazado (un solo uso).
  const second = svc.resetPassword(token, "otraClave12");
  assert.equal(second.ok, false);
  assert.equal(svc.authenticate("ana@coordia.es", "nuevaClave90"), true);
});

test("T2 (P1): dos solicitudes generan tokens distintos y aleatorios", () => {
  const svc = newService();
  svc.requestRecovery("ana@coordia.es");
  fakeNow.t += 1000;
  svc.requestRecovery("ana@coordia.es");
  const [t1, t2] = mail.sent.map((m) => m.token);
  assert.notEqual(t1, t2);
  assert.ok(t1.length >= 64); // 256 bits en hex = 64 caracteres
});

// ------------------------------- P2 · T3 ------------------------------------
test("T3 (P2): un token caducado se rechaza, incluso con contraseña correcta", () => {
  const svc = newService({ tokenTtlMs: 1000 });
  svc.requestRecovery("ana@coordia.es");
  const token = mail.sent[0].token;

  fakeNow.t += 2000; // el token ha caducado
  const result = svc.resetPassword(token, "nuevaClave90");
  assert.equal(result.ok, false);
  assert.equal(result.reason, "invalid_token");
  assert.equal(svc.authenticate("ana@coordia.es", "secreto123"), true);
  assert.equal(
    svc.audit.ofTypes("reset_expired_token").length,
    1,
    "debe auditar el token caducado",
  );
});

// ------------------------------- P3 · T4 ------------------------------------
test("T4 (P3): el almacén y los registros no contienen el token en claro", () => {
  const svc = newService();
  svc.requestRecovery("ana@coordia.es");
  const token = mail.sent[0].token;

  // Solo hay hashes almacenados, distintos del token.
  const hashes = svc.storedTokenHashes();
  assert.equal(hashes.length, 1);
  const expectedHash = createHash("sha256").update(token).digest();
  assert.ok(expectedHash.equals(hashes[0]));

  // Ningún evento de auditoría contiene el token.
  for (const event of svc.audit.all()) {
    const serialized = JSON.stringify(event);
    assert.ok(!serialized.includes(token), "el registro no debe contener el token");
  }
});

// ------------------------------- P4 · T5 ------------------------------------
test("T5 (P4): la respuesta a la solicitud es idéntica para un correo existente y uno inexistente", () => {
  const svc = newService();
  const forExisting = svc.requestRecovery("ana@coordia.es");
  const forMissing = svc.requestRecovery("nadie@coordia.es");
  assert.deepEqual(forExisting, forMissing);
  // Solo el correo existente provoca el envío real; la respuesta no lo delata.
  assert.equal(mail.sent.length, 1);
  assert.equal(mail.sent[0].email, "ana@coordia.es");
});

// ------------------------------- P5 · T6 ------------------------------------
test("T6 (P5): superado el límite de solicitudes se rechazan nuevas peticiones y la ventana se renueva", () => {
  const svc = newService({ maxRequestsPerWindow: 2, windowMs: 1000 });
  const r1 = svc.requestRecovery("ana@coordia.es");
  const r2 = svc.requestRecovery("ana@coordia.es");
  const r3 = svc.requestRecovery("ana@coordia.es"); // exceso
  assert.deepEqual(r1, r2);
  assert.deepEqual(r2, r3); // la respuesta sigue siendo uniforme
  assert.equal(mail.sent.length, 2, "la tercera solicitud no debe emitir token");
  assert.equal(svc.audit.ofTypes("recovery_rate_limited").length, 1);

  // Tras renovarse la ventana, se puede volver a solicitar.
  fakeNow.t += 1500;
  svc.requestRecovery("ana@coordia.es");
  assert.equal(mail.sent.length, 3);
});

test("T7 (P5/P4): el rechazo por frecuencia no difiere entre cuenta existente e inexistente", () => {
  const svc = newService({ maxRequestsPerWindow: 1, windowMs: 60 * 60 * 1000 });
  const a1 = svc.requestRecovery("ana@coordia.es");
  const a2 = svc.requestRecovery("ana@coordia.es"); // existente, exceso
  const b1 = svc.requestRecovery("fantasma@coordia.es");
  const b2 = svc.requestRecovery("fantasma@coordia.es"); // inexistente, exceso
  assert.deepEqual(a2, b2);
  assert.deepEqual(a1, b1);
  assert.equal(
    svc.audit.ofTypes("recovery_rate_limited").length,
    2,
    "ambos rechazos quedan auditados",
  );
});

// ------------------------------- P6 · T8, T9 ---------------------------------
test("T8 (P6): una contraseña corta se rechaza y el token sigue siendo utilizable", () => {
  const svc = newService();
  svc.requestRecovery("ana@coordia.es");
  const token = mail.sent[0].token;

  const weak = svc.resetPassword(token, "corta");
  assert.equal(weak.ok, false);
  assert.equal(weak.reason, "weak_password");
  assert.equal(svc.authenticate("ana@coordia.es", "secreto123"), true);

  const strong = svc.resetPassword(token, "buenaClave99");
  assert.equal(strong.ok, true, "el token no se consumió con la contraseña débil");
  assert.equal(svc.audit.ofTypes("reset_weak_password").length, 1);
});

test("T9 (P6): tras un restablecimiento la nueva contraseña autentica y la anterior no", () => {
  const svc = newService();
  svc.requestRecovery("ana@coordia.es");
  const token = mail.sent[0].token;
  const result = svc.resetPassword(token, "nuevaClave90");
  assert.equal(result.ok, true);
  assert.equal(svc.authenticate("ana@coordia.es", "nuevaClave90"), true);
  assert.equal(svc.authenticate("ana@coordia.es", "secreto123"), false);
});

// ------------------------------- P7 · T10 -----------------------------------
test("T10 (P7): la secuencia completa de eventos queda registrada, sin tokens en claro", () => {
  const svc = newService({ maxRequestsPerWindow: 2, windowMs: 60 * 60 * 1000 });
  svc.requestRecovery("ana@coordia.es");          // recovery_requested
  svc.requestRecovery("ana@coordia.es");          // recovery_requested
  svc.requestRecovery("ana@coordia.es");          // recovery_rate_limited
  const token = mail.sent[0].token;
  svc.resetPassword("token-falso", "nuevaClave90"); // reset_invalid_token
  svc.resetPassword(token, "corta");              // reset_weak_password
  const ok = svc.resetPassword(token, "nuevaClave90"); // reset_success

  assert.equal(ok.ok, true);
  const types = svc.audit.all().map((e) => e.type);
  assert.deepEqual(types, [
    "recovery_requested",
    "recovery_requested",
    "recovery_rate_limited",
    "reset_invalid_token",
    "reset_weak_password",
    "reset_success",
  ]);
  for (const event of svc.audit.all()) {
    assert.ok(!JSON.stringify(event).includes(token));
  }
});

// ------------------------------- P8 · T11 -----------------------------------
test("T11 (P8): las sesiones activas quedan revocadas tras el restablecimiento", () => {
  const svc = newService();
  const sessionId = svc.openSession("ana@coordia.es", "secreto123");
  assert.ok(sessionId !== null);
  assert.equal(svc.isSessionActive(sessionId!), true);

  svc.requestRecovery("ana@coordia.es");
  const token = mail.sent[0].token;
  svc.resetPassword(token, "nuevaClave90");

  assert.equal(svc.isSessionActive(sessionId!), false);
  assert.equal(svc.authenticate("ana@coordia.es", "nuevaClave90"), true);
});

// ------------------------------- P9 · T12 -----------------------------------
test("T12 (P9): un token truncado o alterado se rechaza (comparación sobre hash)", () => {
  const svc = newService();
  svc.requestRecovery("ana@coordia.es");
  const token = mail.sent[0].token;

  const truncated = svc.resetPassword(token.slice(0, -2), "nuevaClave90");
  assert.equal(truncated.ok, false);
  assert.equal(truncated.reason, "invalid_token");

  const altered = svc.resetPassword("z" + token.slice(1), "nuevaClave90");
  assert.equal(altered.ok, false);

  // El token intacto sigue funcionando: no se consumió en los intentos.
  const ok = svc.resetPassword(token, "nuevaClave90");
  assert.equal(ok.ok, true);
});
