import { LeaveService } from './leave.service';
import { CreateLeaveDto } from './dto/create-leave.dto';
import { UpdateLeaveStatusDto } from './dto/update-leave-status.dto';
import { QueryLeaveDto } from './dto/query-leave.dto';
import { LeaveVm, PaginatedLeaveVm, LeaveBalanceVm } from './vms/leave.vm';
import { User } from '../user/entities/user.entity';
export declare class LeaveController {
    private readonly leaveService;
    constructor(leaveService: LeaveService);
    create(createLeaveDto: CreateLeaveDto, user: User): Promise<LeaveVm>;
    findCompanyLeaves(queryDto: QueryLeaveDto): Promise<PaginatedLeaveVm>;
    findTeamLeaves(queryDto: QueryLeaveDto, user: User): Promise<PaginatedLeaveVm>;
    findMyLeaves(queryDto: QueryLeaveDto, user: User): Promise<PaginatedLeaveVm>;
    getLeaveBalance(user: User): Promise<LeaveBalanceVm>;
    approve(id: string, updateStatusDto: Omit<UpdateLeaveStatusDto, 'status'>, user: User): Promise<LeaveVm>;
    reject(id: string, updateStatusDto: Omit<UpdateLeaveStatusDto, 'status'>, user: User): Promise<LeaveVm>;
    cancel(id: string, user: User): Promise<LeaveVm>;
}
