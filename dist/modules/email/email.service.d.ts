import { ConfigService } from '@nestjs/config';
export declare class EmailService {
    private configService;
    private transporter;
    constructor(configService: ConfigService);
    sendUserCredentials(email: string, name: string, password: string): Promise<void>;
    sendLeaveRequestNotification(to: string, employeeName: string, leaveType: string, startDate: string, endDate: string, reason: string): Promise<void>;
    sendLeaveStatusUpdate(to: string, employeeName: string, leaveType: string, startDate: string, endDate: string, status: string, comments?: string): Promise<void>;
    sendAnnouncement(to: string[], title: string, message: string, senderName: string): Promise<void>;
    private sendEmail;
    private getEmailTemplate;
}
