import { AnnouncementService } from './announcement.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { AnnouncementVm, PaginatedAnnouncementVm } from './vms/announcement.vm';
import { User } from '../user/entities/user.entity';
export declare class AnnouncementController {
    private readonly announcementService;
    constructor(announcementService: AnnouncementService);
    create(createAnnouncementDto: CreateAnnouncementDto, user: User): Promise<AnnouncementVm>;
    findAll(user: User, page?: number, limit?: number): Promise<PaginatedAnnouncementVm>;
}
