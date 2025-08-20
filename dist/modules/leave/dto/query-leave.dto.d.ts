import { LeaveStatus } from '../../../enums/leave-status.enum';
import { LeaveType } from '../../../enums/leave-type.enum';
export declare class QueryLeaveDto {
    page?: number;
    limit?: number;
    status?: LeaveStatus;
    leaveType?: LeaveType;
    userId?: string;
}
