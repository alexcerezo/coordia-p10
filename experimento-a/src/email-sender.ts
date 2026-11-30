/**
 * Simulación del envío de correo electrónico (Experimento A).
 * En un entorno real esto delegaría en el servicio de correo.
 */

export function sendRecoveryEmail(email: string, token: string): void {
  // En producción: enviar el correo con el enlace de recuperación.
  console.log(`Correo enviado a ${email} con el token ${token}`);
}
