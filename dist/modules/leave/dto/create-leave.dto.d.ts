import { LeaveType } from '../../../enums/leave-type.enum';
export declare class CreateLeaveDto {
    leaveType: LeaveType;
    startDate: string;
    endDate: string;
    reason: string;
}
