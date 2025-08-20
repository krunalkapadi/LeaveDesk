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
exports.AnnouncementService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const class_transformer_1 = require("class-transformer");
const announcement_entity_1 = require("./entities/announcement.entity");
const user_entity_1 = require("../user/entities/user.entity");
const email_service_1 = require("../email/email.service");
const activity_log_service_1 = require("../activity-log/activity-log.service");
const announcement_vm_1 = require("./vms/announcement.vm");
const user_role_enum_1 = require("../../enums/user-role.enum");
let AnnouncementService = class AnnouncementService {
    constructor(announcementRepository, userRepository, emailService, activityLogService) {
        this.announcementRepository = announcementRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
        this.activityLogService = activityLogService;
    }
    async create(createAnnouncementDto, createdBy) {
        const { targetRole, title, message } = createAnnouncementDto;
        this.validateAnnouncementPermissions(createdBy.role, targetRole);
        const announcement = this.announcementRepository.create({
            createdById: createdBy.id,
            targetRole,
            title,
            message,
        });
        const savedAnnouncement = await this.announcementRepository.save(announcement);
        const targetUsers = await this.getTargetUsers(targetRole, createdBy);
        if (targetUsers.length > 0) {
            const emailAddresses = targetUsers.map(user => user.email);
            await this.emailService.sendAnnouncement(emailAddresses, title, message, createdBy.name);
        }
        await this.activityLogService.create({
            userId: createdBy.id,
            action: 'CREATE_ANNOUNCEMENT',
            details: `Created announcement "${title}" for ${targetRole} users`,
        });
        const announcementWithRelations = await this.announcementRepository.findOne({
            where: { id: savedAnnouncement.id },
            relations: ['createdBy'],
        });
        return (0, class_transformer_1.plainToInstance)(announcement_vm_1.AnnouncementVm, announcementWithRelations, {
            excludeExtraneousValues: true,
        });
    }
    async findAll(user, options) {
        const { page = 1, limit = 10 } = options;
        const skip = (page - 1) * limit;
        const targetRoles = [user.role];
        if (user.role === user_role_enum_1.UserRole.HR || user.role === user_role_enum_1.UserRole.ADMIN) {
            targetRoles.push(user_role_enum_1.UserRole.EMPLOYEE, user_role_enum_1.UserRole.MANAGER, user_role_enum_1.UserRole.HR, user_role_enum_1.UserRole.ADMIN);
        }
        const [announcements, total] = await this.announcementRepository.findAndCount({
            where: { targetRole: (0, typeorm_2.In)(targetRoles) },
            relations: ['createdBy'],
            order: { createdAt: 'DESC' },
            skip,
            take: limit,
        });
        const result = {
            data: announcements,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
        return (0, class_transformer_1.plainToInstance)(announcement_vm_1.PaginatedAnnouncementVm, result, {
            excludeExtraneousValues: true,
        });
    }
    validateAnnouncementPermissions(senderRole, targetRole) {
        const permissions = {
            [user_role_enum_1.UserRole.ADMIN]: [user_role_enum_1.UserRole.HR, user_role_enum_1.UserRole.MANAGER, user_role_enum_1.UserRole.EMPLOYEE],
            [user_role_enum_1.UserRole.HR]: [user_role_enum_1.UserRole.MANAGER, user_role_enum_1.UserRole.EMPLOYEE],
            [user_role_enum_1.UserRole.MANAGER]: [user_role_enum_1.UserRole.EMPLOYEE],
            [user_role_enum_1.UserRole.EMPLOYEE]: [],
        };
        const allowedTargets = permissions[senderRole] || [];
        if (!allowedTargets.includes(targetRole)) {
            throw new Error(`${senderRole} cannot send announcements to ${targetRole} users`);
        }
    }
    async getTargetUsers(targetRole, sender) {
        let whereCondition = { role: targetRole, active: true };
        if (sender.role === user_role_enum_1.UserRole.MANAGER && targetRole === user_role_enum_1.UserRole.EMPLOYEE) {
            whereCondition.managerId = sender.id;
        }
        return this.userRepository.find({
            where: whereCondition,
            select: ['id', 'email', 'name'],
        });
    }
};
exports.AnnouncementService = AnnouncementService;
exports.AnnouncementService = AnnouncementService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(announcement_entity_1.Announcement)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        email_service_1.EmailService,
        activity_log_service_1.ActivityLogService])
], AnnouncementService);
//# sourceMappingURL=announcement.service.js.map