import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface EmailTemplateData {
  [key: string]: string | number | boolean;
}

@Injectable()
export class EmailService implements OnModuleInit {
  private readonly logger = new Logger(EmailService.name);
  private transporter: Transporter;
  private fromAddress: string;
  private isConfigured = false;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    const smtpHost = this.configService.get<string>('SMTP_HOST');
    const smtpPort = this.configService.get<number>('SMTP_PORT', 587);
    const smtpUser = this.configService.get<string>('SMTP_USER');
    const smtpPass = this.configService.get<string>('SMTP_PASS');
    this.fromAddress = this.configService.get<string>('SMTP_FROM', 'noreply@zanza.app');

    if (!smtpHost || !smtpUser || !smtpPass) {
      this.logger.warn('SMTP not configured - emails will be logged only');
      return;
    }

    try {
      this.transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await this.transporter.verify();
      this.isConfigured = true;
      this.logger.log('SMTP connection established');
    } catch (error) {
      this.logger.error('Failed to connect to SMTP server', error);
    }
  }

  async sendEmail(options: SendEmailOptions): Promise<boolean> {
    if (!this.isConfigured) {
      this.logger.log(`[DEV MODE] Email would be sent to: ${options.to}`);
      this.logger.log(`[DEV MODE] Subject: ${options.subject}`);
      this.logger.log(`[DEV MODE] HTML: ${options.html.substring(0, 200)}...`);
      return true;
    }

    try {
      const result = await this.transporter.sendMail({
        from: this.fromAddress,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      });

      this.logger.log(`Email sent to ${options.to}: ${result.messageId}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${options.to}`, error);
      return false;
    }
  }

  async sendVerificationEmail(email: string, token: string, name?: string): Promise<boolean> {
    const appUrl = this.configService.get<string>('APP_URL', 'http://localhost:3001');
    const verifyUrl = `${appUrl}/verify-email?token=${token}`;

    const html = this.getVerificationEmailTemplate({
      name: name || email,
      verifyUrl,
    });

    return this.sendEmail({
      to: email,
      subject: 'Verifica la tua email - Zanza',
      html,
    });
  }

  async sendPasswordResetEmail(email: string, token: string, name?: string): Promise<boolean> {
    const appUrl = this.configService.get<string>('APP_URL', 'http://localhost:3001');
    const resetUrl = `${appUrl}/reset-password?token=${token}`;

    const html = this.getPasswordResetEmailTemplate({
      name: name || email,
      resetUrl,
    });

    return this.sendEmail({
      to: email,
      subject: 'Reimposta la tua password - Zanza',
      html,
    });
  }

  async sendWelcomeEmail(email: string, name?: string): Promise<boolean> {
    const html = this.getWelcomeEmailTemplate({
      name: name || 'Utente',
    });

    return this.sendEmail({
      to: email,
      subject: 'Benvenuto su Zanza!',
      html,
    });
  }

  async send2FACodeEmail(email: string, code: string): Promise<boolean> {
    const html = this.get2FACodeEmailTemplate({ code });

    return this.sendEmail({
      to: email,
      subject: 'Il tuo codice di accesso - Zanza',
      html,
    });
  }

  private getBaseTemplate(content: string): string {
    return `
<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Zanza</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background: #f4f4f5; }
    .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
    .card { background: #fff; border-radius: 12px; padding: 40px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
    .logo { text-align: center; margin-bottom: 30px; }
    .logo span { font-size: 32px; font-weight: bold; color: #6366f1; }
    .btn { display: inline-block; background: #6366f1; color: #fff !important; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-weight: 600; margin: 20px 0; }
    .btn:hover { background: #4f46e5; }
    .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
    .code { font-size: 32px; font-weight: bold; letter-spacing: 8px; text-align: center; background: #f4f4f5; padding: 20px; border-radius: 8px; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <div class="logo"><span>Zanza</span></div>
      ${content}
    </div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} Zanza. Tutti i diritti riservati.</p>
      <p>Se non hai richiesto questa email, puoi ignorarla.</p>
    </div>
  </div>
</body>
</html>`;
  }

  private getVerificationEmailTemplate(data: { name: string; verifyUrl: string }): string {
    return this.getBaseTemplate(`
      <h1 style="margin-bottom: 20px;">Verifica la tua email</h1>
      <p>Ciao ${data.name},</p>
      <p>Grazie per esserti registrato su Zanza! Per completare la registrazione, clicca sul pulsante qui sotto per verificare il tuo indirizzo email.</p>
      <p style="text-align: center;">
        <a href="${data.verifyUrl}" class="btn">Verifica Email</a>
      </p>
      <p style="color: #666; font-size: 14px;">Se il pulsante non funziona, copia e incolla questo link nel browser:</p>
      <p style="color: #666; font-size: 12px; word-break: break-all;">${data.verifyUrl}</p>
      <p style="color: #666; font-size: 14px; margin-top: 20px;">Questo link scadrà tra 24 ore.</p>
    `);
  }

  private getPasswordResetEmailTemplate(data: { name: string; resetUrl: string }): string {
    return this.getBaseTemplate(`
      <h1 style="margin-bottom: 20px;">Reimposta la tua password</h1>
      <p>Ciao ${data.name},</p>
      <p>Hai richiesto di reimpostare la tua password su Zanza. Clicca sul pulsante qui sotto per creare una nuova password.</p>
      <p style="text-align: center;">
        <a href="${data.resetUrl}" class="btn">Reimposta Password</a>
      </p>
      <p style="color: #666; font-size: 14px;">Se il pulsante non funziona, copia e incolla questo link nel browser:</p>
      <p style="color: #666; font-size: 12px; word-break: break-all;">${data.resetUrl}</p>
      <p style="color: #666; font-size: 14px; margin-top: 20px;">Questo link scadrà tra 1 ora.</p>
      <p style="color: #999; font-size: 14px;">Se non hai richiesto questa email, ignora questo messaggio. La tua password non verrà modificata.</p>
    `);
  }

  private getWelcomeEmailTemplate(data: { name: string }): string {
    return this.getBaseTemplate(`
      <h1 style="margin-bottom: 20px;">Benvenuto su Zanza!</h1>
      <p>Ciao ${data.name},</p>
      <p>Il tuo account è stato verificato con successo! Ora puoi iniziare ad usare Zanza.</p>
      <h3>Cosa puoi fare ora:</h3>
      <ul>
        <li>Completa il tuo profilo</li>
        <li>Esplora gli annunci disponibili</li>
        <li>Pubblica il tuo primo annuncio</li>
        <li>Configura le tue preferenze di notifica</li>
      </ul>
      <p style="text-align: center;">
        <a href="${this.configService.get<string>('APP_URL', 'http://localhost:3001')}/dashboard" class="btn">Vai alla Dashboard</a>
      </p>
    `);
  }

  private get2FACodeEmailTemplate(data: { code: string }): string {
    return this.getBaseTemplate(`
      <h1 style="margin-bottom: 20px;">Codice di verifica</h1>
      <p>Usa questo codice per completare l'accesso al tuo account Zanza:</p>
      <div class="code">${data.code}</div>
      <p style="color: #666; font-size: 14px; text-align: center;">Il codice scadrà tra 10 minuti.</p>
      <p style="color: #999; font-size: 14px; margin-top: 20px;">Se non stai cercando di accedere al tuo account, qualcuno potrebbe stare tentando di accedere. Ti consigliamo di cambiare la tua password.</p>
    `);
  }
}
