import { SendEmailCommand, SESClient } from '@aws-sdk/client-ses';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
}

export type EmailProviderType = 'smtp' | 'ses' | 'mock';

@Injectable()
export class EmailService implements OnModuleInit {
  private readonly logger = new Logger(EmailService.name);
  private readonly provider: EmailProviderType;
  private readonly transporter: nodemailer.Transporter | null = null;
  private readonly sesClient: SESClient | null = null;
  private readonly defaultFrom: string;

  constructor(private readonly configService: ConfigService) {
    this.provider = this.configService.get<EmailProviderType>('email.provider') || 'smtp';
    this.defaultFrom =
      this.configService.get<string>('email.from') ||
      this.configService.get<string>('email.smtp.user') ||
      'noreply@bizcore.io';

    // 1. Initialize SMTP (Active by default, e.g. Gmail)
    if (this.provider === 'smtp') {
      const host = this.configService.get<string>('email.smtp.host') || 'smtp.gmail.com';
      const port = this.configService.get<number>('email.smtp.port') || 465;
      const secure = this.configService.get<boolean>('email.smtp.secure') ?? true;
      const user = this.configService.get<string>('email.smtp.user') || '';
      const password = (this.configService.get<string>('email.smtp.password') || '').replace(
        /\s+/g,
        '',
      );

      if (user && password) {
        this.transporter = nodemailer.createTransport({
          host,
          port,
          secure,
          auth: {
            user,
            pass: password,
          },
        });
        this.logger.log(`SMTP Email Service initialized: ${user} via ${host}:${port}`);
      } else {
        this.logger.warn(
          'SMTP credentials not fully configured. Email service will run in mock logging mode.',
        );
      }
    }

    // 2. Initialize AWS SES (Optional / configured for future migration)
    if (this.provider === 'ses') {
      const sesRegion =
        this.configService.get<string>('email.ses.region') ||
        this.configService.get<string>('s3.region') ||
        'ap-southeast-2';
      const accessKeyId =
        this.configService.get<string>('email.ses.accessKey') ||
        this.configService.get<string>('s3.accessKey');
      const secretAccessKey =
        this.configService.get<string>('email.ses.secretKey') ||
        this.configService.get<string>('s3.secretKey');

      if (accessKeyId && secretAccessKey) {
        this.sesClient = new SESClient({
          region: sesRegion,
          credentials: {
            accessKeyId,
            secretAccessKey,
          },
        });
        this.logger.log(`AWS SES Email Service initialized with region: ${sesRegion}`);
      } else {
        this.logger.warn(
          'AWS SES credentials not fully configured. Email service will run in mock logging mode.',
        );
      }
    }
  }

  async onModuleInit() {
    if (this.transporter) {
      try {
        await this.transporter.verify();
        this.logger.log('SMTP mail server connection verified successfully.');
      } catch (err) {
        const error = err as Error;
        this.logger.warn(`SMTP mail server verification failed: ${error.message}`);
      }
    }
  }

  isConfigured(): boolean {
    return this.transporter !== null || this.sesClient !== null;
  }

  getActiveProvider(): EmailProviderType {
    if (this.provider === 'smtp' && this.transporter) return 'smtp';
    if (this.provider === 'ses' && this.sesClient) return 'ses';
    return 'mock';
  }

  /**
   * Send an email via the active provider (SMTP Gmail or AWS SES) or fallback to mock logger.
   */
  async sendEmail(options: SendEmailOptions): Promise<{ success: boolean; messageId?: string }> {
    const recipients = Array.isArray(options.to) ? options.to : [options.to];
    const fromAddress = options.from || this.defaultFrom;

    // A. Send via SMTP (Gmail)
    if (this.provider === 'smtp' && this.transporter) {
      try {
        const info = await this.transporter.sendMail({
          from: fromAddress,
          to: recipients,
          subject: options.subject,
          html: options.html,
          text: options.text,
        });

        this.logger.log(
          `[SMTP] Email sent successfully to ${recipients.join(', ')} (Message ID: ${info.messageId})`,
        );
        return { success: true, messageId: info.messageId };
      } catch (err) {
        const error = err as Error;
        this.logger.error(
          `[SMTP] Failed to send email to ${recipients.join(', ')}: ${error.message}`,
          error.stack,
        );
        return { success: false };
      }
    }

    // B. Send via AWS SES
    if (this.provider === 'ses' && this.sesClient) {
      try {
        const command = new SendEmailCommand({
          Source: fromAddress,
          Destination: {
            ToAddresses: recipients,
          },
          Message: {
            Subject: {
              Data: options.subject,
              Charset: 'UTF-8',
            },
            Body: {
              Html: {
                Data: options.html,
                Charset: 'UTF-8',
              },
              ...(options.text ? { Text: { Data: options.text, Charset: 'UTF-8' } } : {}),
            },
          },
        });

        const response = await this.sesClient.send(command);
        this.logger.log(
          `[SES] Email sent successfully to ${recipients.join(', ')} (Message ID: ${response.MessageId})`,
        );
        return { success: true, messageId: response.MessageId };
      } catch (err) {
        const error = err as Error;
        this.logger.error(
          `[SES] Failed to send email to ${recipients.join(', ')}: ${error.message}`,
          error.stack,
        );
        return { success: false };
      }
    }

    // C. Dev Mock Fallback
    this.logger.log(`[DEV EMAIL MOCK] To: ${recipients.join(', ')} | Subject: ${options.subject}`);
    return { success: true, messageId: `mock-msg-${Date.now()}` };
  }

  async sendInvoiceEmail(
    to: string,
    invoiceNumber: string,
    grandTotal: number,
    downloadUrl: string,
  ) {
    const subject = `Invoice ${invoiceNumber} from BizCore`;
    const html = `
      <div style="font-family: sans-serif; padding: 20px;">
        <h2>Tax Invoice: ${invoiceNumber}</h2>
        <p>Dear Customer,</p>
        <p>Thank you for your business. Your invoice for <strong>₹${grandTotal.toFixed(2)}</strong> has been generated.</p>
        <p><a href="${downloadUrl}" style="background: #2563eb; color: #ffffff; padding: 10px 18px; text-decoration: none; border-radius: 4px; display: inline-block;">Download / View Invoice</a></p>
      </div>
    `;
    return this.sendEmail({ to, subject, html });
  }

  async sendPayslipEmail(
    to: string,
    employeeName: string,
    month: number,
    year: number,
    downloadUrl: string,
  ) {
    const subject = `Your Payslip for ${month}/${year} is available`;
    const html = `
      <div style="font-family: sans-serif; padding: 20px;">
        <h2>Monthly Payslip: ${month}/${year}</h2>
        <p>Hi ${employeeName},</p>
        <p>Your salary slip for ${month}/${year} has been processed and is ready for download.</p>
        <p><a href="${downloadUrl}" style="background: #059669; color: #ffffff; padding: 10px 18px; text-decoration: none; border-radius: 4px; display: inline-block;">View Payslip</a></p>
      </div>
    `;
    return this.sendEmail({ to, subject, html });
  }
}
