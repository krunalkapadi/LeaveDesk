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
exports.UserService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const class_transformer_1 = require("class-transformer");
const user_entity_1 = require("./entities/user.entity");
const email_service_1 = require("../email/email.service");
const activity_log_service_1 = require("../activity-log/activity-log.service");
const user_vm_1 = require("./vms/user.vm");
const user_role_enum_1 = require("../../enums/user-role.enum");
const password_util_1 = require("../../utils/password.util");
const messages_constant_1 = require("../../constants/messages.constant");
const defaults_constant_1 = require("../../constants/defaults.constant");
let UserService = class UserService {
    constructor(userRepository, emailService, activityLogService) {
        this.userRepository = userRepository;
        this.emailService = emailService;
        this.activityLogService = activityLogService;
    }
    async create(createUserDto, createdBy) {
        const existingUser = await this.userRepository.findOne({
            where: { email: createUserDto.email },
        });
        if (existingUser) {
            throw new common_1.BadRequestException(messages_constant_1.MESSAGES.USER.EMAIL_EXISTS);
        }
        this.validateRoleCreationPermissions(createdBy?.role, createUserDto.role);
        const password = createUserDto.password || password_util_1.PasswordUtil.generate();
        const hashedPassword = await password_util_1.PasswordUtil.hash(password);
        if (createUserDto.managerId) {
            const manager = await this.userRepository.findOne({
                where: { id: createUserDto.managerId },
            });
            if (!manager) {
                throw new common_1.BadRequestException('Manager not found');
            }
            if (manager.role !== user_role_enum_1.UserRole.MANAGER && manager.role !== user_role_enum_1.UserRole.HR) {
                throw new common_1.BadRequestException('Manager must have MANAGER or HR role');
            }
        }
        const user = this.userRepository.create({
            ...createUserDto,
            password: hashedPassword,
            annualLeaveBalance: defaults_constant_1.DEFAULTS.LEAVE_BALANCE.ANNUAL,
            sickLeaveBalance: defaults_constant_1.DEFAULTS.LEAVE_BALANCE.SICK,
            maternityLeaveBalance: defaults_constant_1.DEFAULTS.LEAVE_BALANCE.MATERNITY,
            paternityLeaveBalance: defaults_constant_1.DEFAULTS.LEAVE_BALANCE.PATERNITY,
            emergencyLeaveBalance: defaults_constant_1.DEFAULTS.LEAVE_BALANCE.EMERGENCY,
        });
        const savedUser = await this.userRepository.save(user);
        await this.emailService.sendUserCredentials(savedUser.email, savedUser.name, password);
        if (createdBy) {
            await this.activityLogService.create({
                userId: createdBy.id,
                action: 'CREATE_USER',
                details: `Created user: ${savedUser.name} (${savedUser.role})`,
            });
        }
        return (0, class_transformer_1.plainToInstance)(user_vm_1.UserVm, savedUser, { excludeExtraneousValues: true });
    }
    async findAll(queryDto) {
        const { page, limit, role, department, search } = queryDto;
        const skip = (page - 1) * limit;
        const queryBuilder = this.userRepository
            .createQueryBuilder('user')
            .leftJoinAndSelect('user.manager', 'manager')
            .select([
            'user',
            'manager.id',
            'manager.name',
            'manager.email',
        ]);
        if (role) {
            queryBuilder.andWhere('user.role = :role', { role });
        }
        if (department) {
            queryBuilder.andWhere('user.department ILIKE :department', {
                department: `%${department}%`,
            });
        }
        if (search) {
            queryBuilder.andWhere('(user.name ILIKE :search OR user.email ILIKE :search)', { search: `%${search}%` });
        }
        const total = await queryBuilder.getCount();
        const users = await queryBuilder
            .skip(skip)
            .take(limit)
            .getMany();
        const result = {
            data: users,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
        return (0, class_transformer_1.plainToInstance)(user_vm_1.PaginatedUserVm, result, {
            excludeExtraneousValues: true,
        });
    }
    async findById(id) {
        const user = await this.userRepository.findOne({
            where: { id },
            relations: ['manager', 'subordinates'],
        });
        if (!user) {
            throw new common_1.NotFoundException(messages_constant_1.MESSAGES.USER.NOT_FOUND);
        }
        return user;
    }
    async findByEmail(email) {
        return this.userRepository.findOne({
            where: { email },
            relations: ['manager'],
        });
    }
    async update(id, updateUserDto, updatedBy) {
        const user = await this.findById(id);
        if (updateUserDto.managerId) {
            const manager = await this.userRepository.findOne({
                where: { id: updateUserDto.managerId },
            });
            if (!manager) {
                throw new common_1.BadRequestException('Manager not found');
            }
            if (manager.role !== user_role_enum_1.UserRole.MANAGER && manager.role !== user_role_enum_1.UserRole.HR) {
                throw new common_1.BadRequestException('Manager must have MANAGER or HR role');
            }
        }
        if (updateUserDto.password) {
            updateUserDto.password = await password_util_1.PasswordUtil.hash(updateUserDto.password);
        }
        await this.userRepository.update(id, updateUserDto);
        if (updatedBy) {
            await this.activityLogService.create({
                userId: updatedBy.id,
                action: 'UPDATE_USER',
                details: `Updated user: ${user.name}`,
            });
        }
        const updatedUser = await this.findById(id);
        return (0, class_transformer_1.plainToInstance)(user_vm_1.UserVm, updatedUser, {
            excludeExtraneousValues: true,
        });
    }
    async remove(id, removedBy) {
        const user = await this.findById(id);
        if (user.role === user_role_enum_1.UserRole.ADMIN) {
            const adminCount = await this.userRepository.count({
                where: { role: user_role_enum_1.UserRole.ADMIN, active: true },
            });
            if (adminCount <= 1) {
                throw new common_1.BadRequestException('Cannot delete the last active admin user');
            }
        }
        await this.userRepository.delete(id);
        if (removedBy) {
            await this.activityLogService.create({
                userId: removedBy.id,
                action: 'DELETE_USER',
                details: `Deleted user: ${user.name} (${user.role})`,
            });
        }
    }
    async getSubordinates(managerId) {
        const subordinates = await this.userRepository.find({
            where: { managerId },
            relations: ['manager'],
        });
        return (0, class_transformer_1.plainToInstance)(user_vm_1.UserVm, subordinates, {
            excludeExtraneousValues: true,
        });
    }
    validateRoleCreationPermissions(creatorRole, targetRole) {
        if (!creatorRole)
            return;
        const permissions = {
            [user_role_enum_1.UserRole.ADMIN]: [user_role_enum_1.UserRole.HR, user_role_enum_1.UserRole.MANAGER, user_role_enum_1.UserRole.EMPLOYEE],
            [user_role_enum_1.UserRole.HR]: [user_role_enum_1.UserRole.MANAGER, user_role_enum_1.UserRole.EMPLOYEE],
            [user_role_enum_1.UserRole.MANAGER]: [],
            [user_role_enum_1.UserRole.EMPLOYEE]: [],
        };
        const allowedRoles = permissions[creatorRole] || [];
        if (!allowedRoles.includes(targetRole)) {
            throw new common_1.ForbiddenException(`${creatorRole} cannot create users with role ${targetRole}`);
        }
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        email_service_1.EmailService,
        activity_log_service_1.ActivityLogService])
], UserService);
//# sourceMappingURL=user.service.js.map