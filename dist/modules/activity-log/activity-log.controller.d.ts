import { ActivityLogService } from './activity-log.service';
import { PaginatedActivityLogVm } from './vms/activity-log.vm';
export declare class ActivityLogController {
    private readonly activityLogService;
    constructor(activityLogService: ActivityLogService);
    findAll(page?: number, limit?: number): Promise<PaginatedActivityLogVm>;
}
