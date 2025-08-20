import { LeaveStatus } from '../../../enums/leave-status.enum';
import { LeaveType } from '../../../enums/leave-type.enum';
export declare class LeaveVm {
    id: string;
    userId: string;
    user: {
        id: string;
        name: string;
        email: string;
        department: string;
    };
    leaveType: LeaveType;
    startDate: Date;
    endDate: Date;
    totalDays: number;
    reason: string;
    status: LeaveStatus;
    comments: string;
    approvedById: string;
    approvedBy: {
        id: string;
        name: string;
        email: string;
    };
    approvedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}
export declare class PaginatedLeaveVm {
    data: LeaveVm[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
export declare class LeaveBalanceVm {
    annualLeaveBalance: number;
    sickLeaveBalance: number;
    maternityLeaveBalance: number;
    paternityLeaveBalance: number;
    emergencyLeaveBalance: number;
}
