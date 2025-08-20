import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { EmailService } from '../email/email.service';
import { ActivityLogService } from '../activity-log/activity-log.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';
import { UserVm, PaginatedUserVm } from './vms/user.vm';
export declare class UserService {
    private readonly userRepository;
    private readonly emailService;
    private readonly activityLogService;
    constructor(userRepository: Repository<User>, emailService: EmailService, activityLogService: ActivityLogService);
    create(createUserDto: CreateUserDto, createdBy?: User): Promise<UserVm>;
    findAll(queryDto: QueryUserDto): Promise<PaginatedUserVm>;
    findById(id: string): Promise<User>;
    findByEmail(email: string): Promise<User>;
    update(id: string, updateUserDto: UpdateUserDto, updatedBy?: User): Promise<UserVm>;
    remove(id: string, removedBy?: User): Promise<void>;
    getSubordinates(managerId: string): Promise<UserVm[]>;
    private validateRoleCreationPermissions;
}
