import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

/**
 * Envío de correos transaccionales con Resend.
 *
 * Si `RESEND_API_KEY` no está configurada, entra en "modo desarrollo":
 * en vez de enviar, imprime el correo (y el enlace con el token) en consola.
 * Así puedes probar el flujo completo antes de crear tu cuenta de Resend.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly resend: Resend | null;
  private readonly remitente: string;
  private readonly appUrl: string;

  constructor(config: ConfigService) {
    const apiKey = config.get<string>('RESEND_API_KEY');
    this.resend = apiKey ? new Resend(apiKey) : null;
    this.remitente = config.get<string>('MAIL_FROM') ?? 'onboarding@resend.dev';
    this.appUrl = config.get<string>('APP_URL') ?? 'http://localhost:3000';

    if (!this.resend) {
      this.logger.warn(
        'RESEND_API_KEY no configurada: los correos se imprimirán en consola (modo desarrollo).',
      );
    }
  }

  async enviarVerificacionCorreo(correo: string, token: string): Promise<void> {
    const enlace = `${this.appUrl}/verificar-correo?token=${token}`;
    await this.enviar(
      correo,
      'Verifica tu cuenta',
      `<p>Gracias por registrarte. Confirma tu cuenta con este enlace:</p>
       <p><a href="${enlace}">Verificar mi cuenta</a></p>
       <p>El enlace caduca en 24 horas.</p>`,
    );
  }

  async enviarRecuperacion(correo: string, token: string): Promise<void> {
    const enlace = `${this.appUrl}/restablecer-contrasena?token=${token}`;
    await this.enviar(
      correo,
      'Restablece tu contraseña',
      `<p>Recibimos una solicitud para restablecer tu contraseña.</p>
       <p><a href="${enlace}">Crear una nueva contraseña</a></p>
       <p>Si no fuiste tú, ignora este correo. El enlace caduca en 1 hora.</p>`,
    );
  }

  private async enviar(
    destinatario: string,
    asunto: string,
    html: string,
  ): Promise<void> {
    if (!this.resend) {
      this.logger.log(
        `[correo simulado] Para: ${destinatario} | Asunto: ${asunto}\n${html}`,
      );
      return;
    }

    const { error } = await this.resend.emails.send({
      from: this.remitente,
      to: destinatario,
      subject: asunto,
      html,
    });

    if (error) {
      // No se expone el detalle al cliente; solo se registra en el servidor.
      this.logger.error(`Fallo al enviar correo: ${JSON.stringify(error)}`);
      throw new Error('No se pudo enviar el correo');
    }
  }
}
