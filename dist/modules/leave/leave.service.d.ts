import { Repository } from 'typeorm';
import { Leave } from './entities/leave.entity';
import { User } from '../user/entities/user.entity';
import { EmailService } from '../email/email.service';
import { ActivityLogService } from '../activity-log/activity-log.service';
import { CreateLeaveDto } from './dto/create-leave.dto';
import { UpdateLeaveStatusDto } from './dto/update-leave-status.dto';
import { QueryLeaveDto } from './dto/query-leave.dto';
import { LeaveVm, PaginatedLeaveVm, LeaveBalanceVm } from './vms/leave.vm';
export declare class LeaveService {
    private readonly leaveRepository;
    private readonly userRepository;
    private readonly emailService;
    private readonly activityLogService;
    constructor(leaveRepository: Repository<Leave>, userRepository: Repository<User>, emailService: EmailService, activityLogService: ActivityLogService);
    create(createLeaveDto: CreateLeaveDto, user: User): Promise<LeaveVm>;
    findAll(queryDto: QueryLeaveDto): Promise<PaginatedLeaveVm>;
    findMyLeaves(user: User, queryDto: QueryLeaveDto): Promise<PaginatedLeaveVm>;
    findTeamLeaves(manager: User, queryDto: QueryLeaveDto): Promise<PaginatedLeaveVm>;
    updateStatus(id: string, updateStatusDto: UpdateLeaveStatusDto, approver: User): Promise<LeaveVm>;
    cancel(id: string, user: User): Promise<LeaveVm>;
    getLeaveBalance(user: User): Promise<LeaveBalanceVm>;
    private validateLeaveBalance;
    private updateUserLeaveBalance;
    private getApprover;
}
