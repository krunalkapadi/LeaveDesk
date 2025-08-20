import { UserRole } from '../../../enums/user-role.enum';
export declare class UserVm {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    department: string;
    managerId: string;
    manager: Partial<UserVm>;
    annualLeaveBalance: number;
    sickLeaveBalance: number;
    maternityLeaveBalance: number;
    paternityLeaveBalance: number;
    emergencyLeaveBalance: number;
    active: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare class PaginatedUserVm {
    data: UserVm[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
