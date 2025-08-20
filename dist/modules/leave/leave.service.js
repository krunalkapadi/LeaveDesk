"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeaveService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const class_transformer_1 = require("class-transformer");
const leave_entity_1 = require("./entities/leave.entity");
const user_entity_1 = require("../user/entities/user.entity");
const email_service_1 = require("../email/email.service");
const activity_log_service_1 = require("../activity-log/activity-log.service");
const leave_vm_1 = require("./vms/leave.vm");
const leave_status_enum_1 = require("../../enums/leave-status.enum");
const leave_type_enum_1 = require("../../enums/leave-type.enum");
const user_role_enum_1 = require("../../enums/user-role.enum");
const date_util_1 = require("../../utils/date.util");
const messages_constant_1 = require("../../constants/messages.constant");
let LeaveService = class LeaveService {
    constructor(leaveRepository, userRepository, emailService, activityLogService) {
        this.leaveRepository = leaveRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
        this.activityLogService = activityLogService;
    }
    async create(createLeaveDto, user) {
        const { leaveType, startDate, endDate, reason } = createLeaveDto;
        const start = new Date(startDate);
        const end = new Date(endDate);
        const now = new Date();
        if (start < now) {
            throw new common_1.BadRequestException('Start date cannot be in the past');
        }
        if (end < start) {
            throw new common_1.BadRequestException('End date must be after start date');
        }
        const totalDays = date_util_1.DateUtil.getWorkingDays(start, end);
        await this.validateLeaveBalance(user, leaveType, totalDays);
        const leave = this.leaveRepository.create({
            userId: user.id,
            leaveType,
            startDate: start,
            endDate: end,
            totalDays,
            reason,
            status: leave_status_enum_1.LeaveStatus.PENDING,
        });
        const savedLeave = await this.leaveRepository.save(leave);
        const approver = await this.getApprover(user);
        if (approver) {
            await this.emailService.sendLeaveRequestNotification(approver.email, user.name, leaveType, date_util_1.DateUtil.formatDate(start), date_util_1.DateUtil.formatDate(end), reason);
        }
        await this.activityLogService.create({
            userId: user.id,
            action: 'CREATE_LEAVE_REQUEST',
            details: `Applied for ${leaveType} leave from ${date_util_1.DateUtil.formatDate(start)} to ${date_util_1.DateUtil.formatDate(end)}`,
        });
        const leaveWithRelations = await this.leaveRepository.findOne({
            where: { id: savedLeave.id },
            relations: ['user', 'approvedBy'],
        });
        return (0, class_transformer_1.plainToInstance)(leave_vm_1.LeaveVm, leaveWithRelations, {
            excludeExtraneousValues: true,
        });
    }
    async findAll(queryDto) {
        const { page, limit, status, leaveType, userId } = queryDto;
        const skip = (page - 1) * limit;
        const queryBuilder = this.leaveRepository
            .createQueryBuilder('leave')
            .leftJoinAndSelect('leave.user', 'user')
            .leftJoinAndSelect('leave.approvedBy', 'approvedBy');
        if (status) {
            queryBuilder.andWhere('leave.status = :status', { status });
        }
        if (leaveType) {
            queryBuilder.andWhere('leave.leaveType = :leaveType', { leaveType });
        }
        if (userId) {
            queryBuilder.andWhere('leave.userId = :userId', { userId });
        }
        queryBuilder.orderBy('leave.createdAt', 'DESC');
        const total = await queryBuilder.getCount();
        const leaves = await queryBuilder
            .skip(skip)
            .take(limit)
            .getMany();
        const result = {
            data: leaves,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
        return (0, class_transformer_1.plainToInstance)(leave_vm_1.PaginatedLeaveVm, result, {
            excludeExtraneousValues: true,
        });
    }
    async findMyLeaves(user, queryDto) {
        return this.findAll({ ...queryDto, userId: user.id });
    }
    async findTeamLeaves(manager, queryDto) {
        const { page, limit, status, leaveType } = queryDto;
        const skip = (page - 1) * limit;
        const queryBuilder = this.leaveRepository
            .createQueryBuilder('leave')
            .leftJoinAndSelect('leave.user', 'user')
            .leftJoinAndSelect('leave.approvedBy', 'approvedBy')
            .where('user.managerId = :managerId', { managerId: manager.id });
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
        const result = {
            data: leaves,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
        return (0, class_transformer_1.plainToInstance)(leave_vm_1.PaginatedLeaveVm, result, {
            excludeExtraneousValues: true,
        });
    }
    async updateStatus(id, updateStatusDto, approver) {
        const { status, comments } = updateStatusDto;
        const leave = await this.leaveRepository.findOne({
            where: { id },
            relations: ['user'],
        });
        if (!leave) {
            throw new common_1.NotFoundException(messages_constant_1.MESSAGES.LEAVE.NOT_FOUND);
        }
        if (leave.status !== leave_status_enum_1.LeaveStatus.PENDING) {
            throw new common_1.BadRequestException(messages_constant_1.MESSAGES.LEAVE.CANNOT_MODIFY);
        }
        if (status === leave_status_enum_1.LeaveStatus.REJECTED && !comments) {
            throw new common_1.BadRequestException('Comments are required for rejection');
        }
        if (status === leave_status_enum_1.LeaveStatus.APPROVED) {
            await this.updateUserLeaveBalance(leave.user, leave.leaveType, leave.totalDays);
        }
        await this.leaveRepository.update(id, {
            status,
            comments,
            approvedById: approver.id,
            approvedAt: new Date(),
        });
        await this.emailService.sendLeaveStatusUpdate(leave.user.email, leave.user.name, leave.leaveType, date_util_1.DateUtil.formatDate(leave.startDate), date_util_1.DateUtil.formatDate(leave.endDate), status, comments);
        await this.activityLogService.create({
            userId: approver.id,
            action: `${status.toUpperCase()}_LEAVE_REQUEST`,
            details: `${status} leave request for ${leave.user.name} (${leave.leaveType})`,
        });
        const updatedLeave = await this.leaveRepository.findOne({
            where: { id },
            relations: ['user', 'approvedBy'],
        });
        return (0, class_transformer_1.plainToInstance)(leave_vm_1.LeaveVm, updatedLeave, {
            excludeExtraneousValues: true,
        });
    }
    async cancel(id, user) {
        const leave = await this.leaveRepository.findOne({
            where: { id, userId: user.id },
            relations: ['user'],
        });
        if (!leave) {
            throw new common_1.NotFoundException(messages_constant_1.MESSAGES.LEAVE.NOT_FOUND);
        }
        if (leave.status !== leave_status_enum_1.LeaveStatus.PENDING) {
            throw new common_1.BadRequestException(messages_constant_1.MESSAGES.LEAVE.CANNOT_MODIFY);
        }
        await this.leaveRepository.update(id, {
            status: leave_status_enum_1.LeaveStatus.CANCELLED,
        });
        await this.activityLogService.create({
            userId: user.id,
            action: 'CANCEL_LEAVE_REQUEST',
            details: `Cancelled ${leave.leaveType} leave request`,
        });
        const updatedLeave = await this.leaveRepository.findOne({
            where: { id },
            relations: ['user', 'approvedBy'],
        });
        return (0, class_transformer_1.plainToInstance)(leave_vm_1.LeaveVm, updatedLeave, {
            excludeExtraneousValues: true,
        });
    }
    async getLeaveBalance(user) {
        return (0, class_transformer_1.plainToInstance)(leave_vm_1.LeaveBalanceVm, {
            annualLeaveBalance: user.annualLeaveBalance,
            sickLeaveBalance: user.sickLeaveBalance,
            maternityLeaveBalance: user.maternityLeaveBalance,
            paternityLeaveBalance: user.paternityLeaveBalance,
            emergencyLeaveBalance: user.emergencyLeaveBalance,
        }, { excludeExtraneousValues: true });
    }
    async validateLeaveBalance(user, leaveType, days) {
        const balanceMap = {
            [leave_type_enum_1.LeaveType.ANNUAL]: user.annualLeaveBalance,
            [leave_type_enum_1.LeaveType.SICK]: user.sickLeaveBalance,
            [leave_type_enum_1.LeaveType.MATERNITY]: user.maternityLeaveBalance,
            [leave_type_enum_1.LeaveType.PATERNITY]: user.paternityLeaveBalance,
            [leave_type_enum_1.LeaveType.EMERGENCY]: user.emergencyLeaveBalance,
            [leave_type_enum_1.LeaveType.UNPAID]: Infinity,
        };
        const availableBalance = balanceMap[leaveType];
        if (availableBalance < days) {
            throw new common_1.BadRequestException(`Insufficient ${leaveType} leave balance. Available: ${availableBalance}, Requested: ${days}`);
        }
    }
    async updateUserLeaveBalance(user, leaveType, days) {
        const updateMap = {
            [leave_type_enum_1.LeaveType.ANNUAL]: { annualLeaveBalance: user.annualLeaveBalance - days },
            [leave_type_enum_1.LeaveType.SICK]: { sickLeaveBalance: user.sickLeaveBalance - days },
            [leave_type_enum_1.LeaveType.MATERNITY]: { maternityLeaveBalance: user.maternityLeaveBalance - days },
            [leave_type_enum_1.LeaveType.PATERNITY]: { paternityLeaveBalance: user.paternityLeaveBalance - days },
            [leave_type_enum_1.LeaveType.EMERGENCY]: { emergencyLeaveBalance: user.emergencyLeaveBalance - days },
            [leave_type_enum_1.LeaveType.UNPAID]: {},
        };
        const updateData = updateMap[leaveType];
        if (Object.keys(updateData).length > 0) {
            await this.userRepository.update(user.id, updateData);
        }
    }
    async getApprover(user) {
        if (user.role === user_role_enum_1.UserRole.EMPLOYEE && user.managerId) {
            return this.userRepository.findOne({ where: { id: user.managerId } });
        }
        if (user.role === user_role_enum_1.UserRole.MANAGER) {
            return this.userRepository.findOne({ where: { role: user_role_enum_1.UserRole.HR } });
        }
        if (user.role === user_role_enum_1.UserRole.HR) {
            return this.userRepository.findOne({ where: { role: user_role_enum_1.UserRole.ADMIN } });
        }
        return null;
    }
};
exports.LeaveService = LeaveService;
exports.LeaveService = LeaveService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(leave_entity_1.Leave)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        email_service_1.EmailService,
        activity_log_service_1.ActivityLogService])
], LeaveService);
//# sourceMappingURL=leave.service.js.map