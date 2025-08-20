import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { Leave } from './entities/leave.entity';
import { User } from '../user/entities/user.entity';
import { EmailService } from '../email/email.service';
import { ActivityLogService } from '../activity-log/activity-log.service';
import { CreateLeaveDto } from './dto/create-leave.dto';
import { UpdateLeaveStatusDto } from './dto/update-leave-status.dto';
import { QueryLeaveDto } from './dto/query-leave.dto';
import { LeaveVm, PaginatedLeaveVm, LeaveBalanceVm } from './vms/leave.vm';
import { LeaveStatus } from '../../enums/leave-status.enum';
import { LeaveType } from '../../enums/leave-type.enum';
import { UserRole } from '../../enums/user-role.enum';
import { DateUtil } from '../../utils/date.util';
import { MESSAGES } from '../../constants/messages.constant';
import { PaginationResult } from '../../interfaces/pagination.interface';

@Injectable()
export class LeaveService {
  constructor(
    @InjectRepository(Leave)
    private readonly leaveRepository: Repository<Leave>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly emailService: EmailService,
    private readonly activityLogService: ActivityLogService,
  ) {}

  async create(createLeaveDto: CreateLeaveDto, user: User): Promise<LeaveVm> {
    const { leaveType, startDate, endDate, reason } = createLeaveDto;

    const start = new Date(startDate);
    const end = new Date(endDate);
    const now = new Date();

    // Validate dates
    if (start < now) {
      throw new BadRequestException('Start date cannot be in the past');
    }

    if (end < start) {
      throw new BadRequestException('End date must be after start date');
    }

    // Calculate total days
    const totalDays = DateUtil.getWorkingDays(start, end);

    // Check leave balance
    await this.validateLeaveBalance(user, leaveType, totalDays);

    // Create leave request
    const leave = this.leaveRepository.create({
      userId: user.id,
      leaveType,
      startDate: start,
      endDate: end,
      totalDays,
      reason,
      status: LeaveStatus.PENDING,
    });

    const savedLeave = await this.leaveRepository.save(leave);

    // Get approver
    const approver = await this.getApprover(user);

    if (approver) {
      // Send notification email
      await this.emailService.sendLeaveRequestNotification(
        approver.email,
        user.name,
        leaveType,
        DateUtil.formatDate(start),
        DateUtil.formatDate(end),
        reason,
      );
    }

    // Log activity
    await this.activityLogService.create({
      userId: user.id,
      action: 'CREATE_LEAVE_REQUEST',
      details: `Applied for ${leaveType} leave from ${DateUtil.formatDate(start)} to ${DateUtil.formatDate(end)}`,
    });

    const leaveWithRelations = await this.leaveRepository.findOne({
      where: { id: savedLeave.id },
      relations: ['user', 'approvedBy'],
    });

    return plainToInstance(LeaveVm, leaveWithRelations, {
      excludeExtraneousValues: true,
    });
  }

  async findAll(queryDto: QueryLeaveDto): Promise<PaginatedLeaveVm> {
    const { page, limit, status, leaveType, userId } = queryDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.leaveRepository
      .createQueryBuilder('leave')
      .leftJoinAndSelect('leave.user', 'user')
      .leftJoinAndSelect('leave.approvedBy', 'approvedBy');

    // Apply filters
    if (status) {
      queryBuilder.andWhere('leave.status = :status', { status });
    }

    if (leaveType) {
      queryBuilder.andWhere('leave.leaveType = :leaveType', { leaveType });
    }

    if (userId) {
      queryBuilder.andWhere('leave.userId = :userId', { userId });
    }

    // Order by creation date (newest first)
    queryBuilder.orderBy('leave.createdAt', 'DESC');

    // Get total count
    const total = await queryBuilder.getCount();

    // Apply pagination
    const leaves = await queryBuilder
      .skip(skip)
      .take(limit)
      .getMany();

    const result: PaginationResult<Leave> = {
      data: leaves,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };

    return plainToInstance(PaginatedLeaveVm, result, {
      excludeExtraneousValues: true,
    });
  }

  async findMyLeaves(user: User, queryDto: QueryLeaveDto): Promise<PaginatedLeaveVm> {
    return this.findAll({ ...queryDto, userId: user.id });
  }

  async findTeamLeaves(manager: User, queryDto: QueryLeaveDto): Promise<PaginatedLeaveVm> {
    const { page, limit, status, leaveType } = queryDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.leaveRepository
      .createQueryBuilder('leave')
      .leftJoinAndSelect('leave.user', 'user')
      .leftJoinAndSelect('leave.approvedBy', 'approvedBy')
      .where('user.managerId = :managerId', { managerId: manager.id });

    // Apply filters
    if (status) {
      queryBuilder.andWhere('leave.status = :status', { status });
    }

    if (leaveType) {
      queryBuilder.andWhere('leave.leaveType = :leaveType', { leaveType });
    }

    queryBuilder.orderBy('leave.createdAt', 'DESC');

    const total = await queryBuilder.getCount();
    const leaves = await queryBuilder
      .skip(skip)
      .take(limit)
      .getMany();

    const result: PaginationResult<Leave> = {
      data: leaves,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };

    return plainToInstance(PaginatedLeaveVm, result, {
      excludeExtraneousValues: true,
    });
  }

  async updateStatus(
    id: string,
    updateStatusDto: UpdateLeaveStatusDto,
    approver: User,
  ): Promise<LeaveVm> {
    const { status, comments } = updateStatusDto;

    const leave = await this.leaveRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!leave) {
      throw new NotFoundException(MESSAGES.LEAVE.NOT_FOUND);
    }

    if (leave.status !== LeaveStatus.PENDING) {
      throw new BadRequestException(MESSAGES.LEAVE.CANNOT_MODIFY);
    }

    // Validate rejection comments
    if (status === LeaveStatus.REJECTED && !comments) {
      throw new BadRequestException('Comments are required for rejection');
    }

    // Update leave balance if approved
    if (status === LeaveStatus.APPROVED) {
      await this.updateUserLeaveBalance(leave.user, leave.leaveType, leave.totalDays);
    }

    // Update leave status
    await this.leaveRepository.update(id, {
      status,
      comments,
      approvedById: approver.id,
      approvedAt: new Date(),
    });

    // Send status update email
    await this.emailService.sendLeaveStatusUpdate(
      leave.user.email,
      leave.user.name,
      leave.leaveType,
      DateUtil.formatDate(leave.startDate),
      DateUtil.formatDate(leave.endDate),
      status,
      comments,
    );

    // Log activity
    await this.activityLogService.create({
      userId: approver.id,
      action: `${status.toUpperCase()}_LEAVE_REQUEST`,
      details: `${status} leave request for ${leave.user.name} (${leave.leaveType})`,
    });

    const updatedLeave = await this.leaveRepository.findOne({
      where: { id },
      relations: ['user', 'approvedBy'],
    });

    return plainToInstance(LeaveVm, updatedLeave, {
      excludeExtraneousValues: true,
    });
  }

  async cancel(id: string, user: User): Promise<LeaveVm> {
    const leave = await this.leaveRepository.findOne({
      where: { id, userId: user.id },
      relations: ['user'],
    });

    if (!leave) {
      throw new NotFoundException(MESSAGES.LEAVE.NOT_FOUND);
    }

    if (leave.status !== LeaveStatus.PENDING) {
      throw new BadRequestException(MESSAGES.LEAVE.CANNOT_MODIFY);
    }

    await this.leaveRepository.update(id, {
      status: LeaveStatus.CANCELLED,
    });

    // Log activity
    await this.activityLogService.create({
      userId: user.id,
      action: 'CANCEL_LEAVE_REQUEST',
      details: `Cancelled ${leave.leaveType} leave request`,
    });

    const updatedLeave = await this.leaveRepository.findOne({
      where: { id },
      relations: ['user', 'approvedBy'],
    });

    return plainToInstance(LeaveVm, updatedLeave, {
      excludeExtraneousValues: true,
    });
  }

  async getLeaveBalance(user: User): Promise<LeaveBalanceVm> {
    return plainToInstance(LeaveBalanceVm, {
      annualLeaveBalance: user.annualLeaveBalance,
      sickLeaveBalance: user.sickLeaveBalance,
      maternityLeaveBalance: user.maternityLeaveBalance,
      paternityLeaveBalance: user.paternityLeaveBalance,
      emergencyLeaveBalance: user.emergencyLeaveBalance,
    }, { excludeExtraneousValues: true });
  }

  private async validateLeaveBalance(
    user: User,
    leaveType: LeaveType,
    days: number,
  ): Promise<void> {
    const balanceMap = {
      [LeaveType.ANNUAL]: user.annualLeaveBalance,
      [LeaveType.SICK]: user.sickLeaveBalance,
      [LeaveType.MATERNITY]: user.maternityLeaveBalance,
      [LeaveType.PATERNITY]: user.paternityLeaveBalance,
      [LeaveType.EMERGENCY]: user.emergencyLeaveBalance,
      [LeaveType.UNPAID]: Infinity, // Unlimited unpaid leave
    };

    const availableBalance = balanceMap[leaveType];

    if (availableBalance < days) {
      throw new BadRequestException(
        `Insufficient ${leaveType} leave balance. Available: ${availableBalance}, Requested: ${days}`,
      );
    }
  }

  private async updateUserLeaveBalance(
    user: User,
    leaveType: LeaveType,
    days: number,
  ): Promise<void> {
    const updateMap = {
      [LeaveType.ANNUAL]: { annualLeaveBalance: user.annualLeaveBalance - days },
      [LeaveType.SICK]: { sickLeaveBalance: user.sickLeaveBalance - days },
      [LeaveType.MATERNITY]: { maternityLeaveBalance: user.maternityLeaveBalance - days },
      [LeaveType.PATERNITY]: { paternityLeaveBalance: user.paternityLeaveBalance - days },
      [LeaveType.EMERGENCY]: { emergencyLeaveBalance: user.emergencyLeaveBalance - days },
      [LeaveType.UNPAID]: {}, // No balance update for unpaid leave
    };

    const updateData = updateMap[leaveType];
    if (Object.keys(updateData).length > 0) {
      await this.userRepository.update(user.id, updateData);
    }
  }

  private async getApprover(user: User): Promise<User | null> {
    if (user.role === UserRole.EMPLOYEE && user.managerId) {
      return this.userRepository.findOne({ where: { id: user.managerId } });
    }

    if (user.role === UserRole.MANAGER) {
      // Manager's leaves go to HR
      return this.userRepository.findOne({ where: { role: UserRole.HR } });
    }

    if (user.role === UserRole.HR) {
      // HR's leaves go to Admin
      return this.userRepository.findOne({ where: { role: UserRole.ADMIN } });
    }

    return null; // Admin doesn't need approval
  }
}