import { LeaveStatus } from '../../../enums/leave-status.enum';
import { LeaveType } from '../../../enums/leave-type.enum';
import { User } from '../../user/entities/user.entity';
export declare class Leave {
    id: string;
    userId: string;
    user: User;
    leaveType: LeaveType;
    startDate: Date;
    endDate: Date;
    totalDays: number;
    reason: string;
    status: LeaveStatus;
    comments: string;
    approvedById: string;
    approvedBy: User;
    approvedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}
