import { Repository } from 'typeorm';
import { Announcement } from './entities/announcement.entity';
import { User } from '../user/entities/user.entity';
import { EmailService } from '../email/email.service';
import { ActivityLogService } from '../activity-log/activity-log.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { AnnouncementVm, PaginatedAnnouncementVm } from './vms/announcement.vm';
import { PaginationOptions } from '../../interfaces/pagination.interface';
export declare class AnnouncementService {
    private readonly announcementRepository;
    private readonly userRepository;
    private readonly emailService;
    private readonly activityLogService;
    constructor(announcementRepository: Repository<Announcement>, userRepository: Repository<User>, emailService: EmailService, activityLogService: ActivityLogService);
    create(createAnnouncementDto: CreateAnnouncementDto, createdBy: User): Promise<AnnouncementVm>;
    findAll(user: User, options: PaginationOptions): Promise<PaginatedAnnouncementVm>;
    private validateAnnouncementPermissions;
    private getTargetUsers;
}
