"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const nodemailer = require("nodemailer");
const fs_1 = require("fs");
const path_1 = require("path");
let EmailService = class EmailService {
    constructor(configService) {
        this.configService = configService;
        this.transporter = nodemailer.createTransport({
            host: this.configService.get('SMTP_HOST'),
            port: this.configService.get('SMTP_PORT'),
            secure: false,
            auth: {
                user: this.configService.get('SMTP_USER'),
                pass: this.configService.get('SMTP_PASSWORD'),
            },
        });
    }
    async sendUserCredentials(email, name, password) {
        const template = this.getEmailTemplate('user-credentials');
        const html = template
            .replace('{{name}}', name)
            .replace('{{email}}', email)
            .replace('{{password}}', password)
            .replace('{{loginUrl}}', this.configService.get('FRONTEND_URL'));
        await this.sendEmail({
            to: email,
            subject: 'Welcome to Leave Management System - Your Account Credentials',
            html,
        });
    }
    async sendLeaveRequestNotification(to, employeeName, leaveType, startDate, endDate, reason) {
        const template = this.getEmailTemplate('leave-request-notification');
        const html = template
            .replace('{{employeeName}}', employeeName)
            .replace('{{leaveType}}', leaveType)
            .replace('{{startDate}}', startDate)
            .replace('{{endDate}}', endDate)
            .replace('{{reason}}', reason)
            .replace('{{dashboardUrl}}', this.configService.get('FRONTEND_URL'));
        await this.sendEmail({
            to,
            subject: `New Leave Request from ${employeeName}`,
            html,
        });
    }
    async sendLeaveStatusUpdate(to, employeeName, leaveType, startDate, endDate, status, comments) {
        const template = this.getEmailTemplate('leave-status-update');
        const html = template
            .replace('{{employeeName}}', employeeName)
            .replace('{{leaveType}}', leaveType)
            .replace('{{startDate}}', startDate)
            .replace('{{endDate}}', endDate)
            .replace('{{status}}', status.toUpperCase())
            .replace('{{comments}}', comments || 'No additional comments')
            .replace('{{dashboardUrl}}', this.configService.get('FRONTEND_URL'));
        await this.sendEmail({
            to,
            subject: `Leave Request ${status.toUpperCase()} - ${leaveType}`,
            html,
        });
    }
    async sendAnnouncement(to, title, message, senderName) {
        const template = this.getEmailTemplate('announcement');
        const html = template
            .replace('{{title}}', title)
            .replace('{{message}}', message)
            .replace('{{senderName}}', senderName)
            .replace('{{dashboardUrl}}', this.configService.get('FRONTEND_URL'));
        const emailPromises = to.map((email) => this.sendEmail({
            to: email,
            subject: `Company Announcement: ${title}`,
            html,
        }));
        await Promise.all(emailPromises);
    }
    async sendEmail(options) {
        try {
            await this.transporter.sendMail({
                from: this.configService.get('SMTP_FROM'),
                to: options.to,
                subject: options.subject,
                html: options.html,
            });
        }
        catch (error) {
            console.error('Failed to send email:', error);
        }
    }
    getEmailTemplate(templateName) {
        try {
            const templatePath = (0, path_1.join)(process.cwd(), 'src', 'templates', `${templateName}.html`);
            return (0, fs_1.readFileSync)(templatePath, 'utf8');
        }
        catch (error) {
            console.error(`Failed to load email template: ${templateName}`, error);
            return '<p>Email template not found</p>';
        }
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], EmailService);
//# sourceMappingURL=email.service.js.map