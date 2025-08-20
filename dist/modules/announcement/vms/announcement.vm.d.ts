import { UserRole } from '../../../enums/user-role.enum';
export declare class AnnouncementVm {
    id: string;
    createdById: string;
    createdBy: {
        id: string;
        name: string;
        email: string;
        role: UserRole;
    };
    targetRole: UserRole;
    title: string;
    message: string;
    createdAt: Date;
}
export declare class PaginatedAnnouncementVm {
    data: AnnouncementVm[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
