import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { readFileSync } from 'fs';
import { join } from 'path';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST'),
      port: this.configService.get<number>('SMTP_PORT'),
      secure: false,
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASSWORD'),
      },
    });
  }

  async sendUserCredentials(
    email: string,
    name: string,
    password: string,
  ): Promise<void> {
    const template = this.getEmailTemplate('user-credentials');
    const html = template
      .replace('{{name}}', name)
      .replace('{{email}}', email)
      .replace('{{password}}', password)
      .replace('{{loginUrl}}', this.configService.get<string>('FRONTEND_URL'));

    await this.sendEmail({
      to: email,
      subject: 'Welcome to Leave Management System - Your Account Credentials',
      html,
    });
  }

  async sendLeaveRequestNotification(
    to: string,
    employeeName: string,
    leaveType: string,
    startDate: string,
    endDate: string,
    reason: string,
  ): Promise<void> {
    const template = this.getEmailTemplate('leave-request-notification');
    const html = template
      .replace('{{employeeName}}', employeeName)
      .replace('{{leaveType}}', leaveType)
      .replace('{{startDate}}', startDate)
      .replace('{{endDate}}', endDate)
      .replace('{{reason}}', reason)
      .replace('{{dashboardUrl}}', this.configService.get<string>('FRONTEND_URL'));

    await this.sendEmail({
      to,
      subject: `New Leave Request from ${employeeName}`,
      html,
    });
  }

  async sendLeaveStatusUpdate(
    to: string,
    employeeName: string,
    leaveType: string,
    startDate: string,
    endDate: string,
    status: string,
    comments?: string,
  ): Promise<void> {
    const template = this.getEmailTemplate('leave-status-update');
    const html = template
      .replace('{{employeeName}}', employeeName)
      .replace('{{leaveType}}', leaveType)
      .replace('{{startDate}}', startDate)
      .replace('{{endDate}}', endDate)
      .replace('{{status}}', status.toUpperCase())
      .replace('{{comments}}', comments || 'No additional comments')
      .replace('{{dashboardUrl}}', this.configService.get<string>('FRONTEND_URL'));

    await this.sendEmail({
      to,
      subject: `Leave Request ${status.toUpperCase()} - ${leaveType}`,
      html,
    });
  }

  async sendAnnouncement(
    to: string[],
    title: string,
    message: string,
    senderName: string,
  ): Promise<void> {
    const template = this.getEmailTemplate('announcement');
    const html = template
      .replace('{{title}}', title)
      .replace('{{message}}', message)
      .replace('{{senderName}}', senderName)
      .replace('{{dashboardUrl}}', this.configService.get<string>('FRONTEND_URL'));

    // Send to each recipient separately to avoid exposing email addresses
    const emailPromises = to.map((email) =>
      this.sendEmail({
        to: email,
        subject: `Company Announcement: ${title}`,
        html,
      }),
    );

    await Promise.all(emailPromises);
  }

  private async sendEmail(options: {
    to: string;
    subject: string;
    html: string;
  }): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: this.configService.get<string>('SMTP_FROM'),
        to: options.to,
        subject: options.subject,
        html: options.html,
      });
    } catch (error) {
      console.error('Failed to send email:', error);
      // In production, you might want to queue failed emails for retry
    }
  }

  private getEmailTemplate(templateName: string): string {
    try {
      const templatePath = join(process.cwd(), 'src', 'templates', `${templateName}.html`);
      return readFileSync(templatePath, 'utf8');
    } catch (error) {
      console.error(`Failed to load email template: ${templateName}`, error);
      return '<p>Email template not found</p>';
    }
  }
}