/**
 * Puerto de envío de correo (canal secundario del patrón).
 * La implementación es sustituible; en pruebas se usa un doble de prueba
 * que registra los envíos.
 */

export interface MailSender {
  sendRecoveryEmail(email: string, token: string): void;
}

export class RecordingMailSender implements MailSender {
  readonly sent: { email: string; token: string }[] = [];

  sendRecoveryEmail(email: string, token: string): void {
    this.sent.push({ email, token });
  }
}
