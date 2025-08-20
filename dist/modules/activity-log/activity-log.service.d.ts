import { Repository } from 'typeorm';
import { ActivityLog } from './entities/activity-log.entity';
import { CreateActivityLogDto } from './dto/create-activity-log.dto';
import { PaginatedActivityLogVm } from './vms/activity-log.vm';
import { PaginationOptions } from '../../interfaces/pagination.interface';
export declare class ActivityLogService {
    private readonly activityLogRepository;
    constructor(activityLogRepository: Repository<ActivityLog>);
    create(createActivityLogDto: CreateActivityLogDto): Promise<ActivityLog>;
    findAll(options: PaginationOptions): Promise<PaginatedActivityLogVm>;
    findByUser(userId: string, options: PaginationOptions): Promise<PaginatedActivityLogVm>;
}
