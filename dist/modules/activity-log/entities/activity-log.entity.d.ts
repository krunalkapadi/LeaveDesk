import { User } from '../../user/entities/user.entity';
export declare class ActivityLog {
    id: string;
    userId: string;
    user: User;
    action: string;
    details: string;
    ipAddress: string;
    createdAt: Date;
}
