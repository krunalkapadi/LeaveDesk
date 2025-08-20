export declare class ActivityLogVm {
    id: string;
    userId: string;
    user: {
        id: string;
        name: string;
        email: string;
    };
    action: string;
    details: string;
    ipAddress: string;
    createdAt: Date;
}
export declare class PaginatedActivityLogVm {
    data: ActivityLogVm[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
