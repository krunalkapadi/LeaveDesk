import { LeaveStatus } from '../../../enums/leave-status.enum';
export declare class UpdateLeaveStatusDto {
    status: LeaveStatus.APPROVED | LeaveStatus.REJECTED;
    comments?: string;
}
