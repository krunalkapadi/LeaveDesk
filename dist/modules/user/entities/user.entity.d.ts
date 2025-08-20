import { UserRole } from '../../../enums/user-role.enum';
import { Leave } from '../../leave/entities/leave.entity';
import { Announcement } from '../../announcement/entities/announcement.entity';
import { ActivityLog } from '../../activity-log/entities/activity-log.entity';
export declare class User {
    id: string;
    name: string;
    email: string;
    password: string;
    role: UserRole;
    department: string;
    managerId: string;
    manager: User;
    subordinates: User[];
    annualLeaveBalance: number;
    sickLeaveBalance: number;
    maternityLeaveBalance: number;
    paternityLeaveBalance: number;
    emergencyLeaveBalance: number;
    active: boolean;
    createdAt: Date;
    updatedAt: Date;
    leaves: Leave[];
    approvedLeaves: Leave[];
    announcements: Announcement[];
    activityLogs: ActivityLog[];
}
