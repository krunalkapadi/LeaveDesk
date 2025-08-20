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
exports.ActivityLogService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const class_transformer_1 = require("class-transformer");
const activity_log_entity_1 = require("./entities/activity-log.entity");
const activity_log_vm_1 = require("./vms/activity-log.vm");
let ActivityLogService = class ActivityLogService {
    constructor(activityLogRepository) {
        this.activityLogRepository = activityLogRepository;
    }
    async create(createActivityLogDto) {
        const activityLog = this.activityLogRepository.create(createActivityLogDto);
        return this.activityLogRepository.save(activityLog);
    }
    async findAll(options) {
        const { page = 1, limit = 10 } = options;
        const skip = (page - 1) * limit;
        const [logs, total] = await this.activityLogRepository.findAndCount({
            relations: ['user'],
            order: { createdAt: 'DESC' },
            skip,
            take: limit,
        });
        const result = {
            data: logs,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
        return (0, class_transformer_1.plainToInstance)(activity_log_vm_1.PaginatedActivityLogVm, result, {
            excludeExtraneousValues: true,
        });
    }
    async findByUser(userId, options) {
        const { page = 1, limit = 10 } = options;
        const skip = (page - 1) * limit;
        const [logs, total] = await this.activityLogRepository.findAndCount({
            where: { userId },
            relations: ['user'],
            order: { createdAt: 'DESC' },
            skip,
            take: limit,
        });
        const result = {
            data: logs,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
        return (0, class_transformer_1.plainToInstance)(activity_log_vm_1.PaginatedActivityLogVm, result, {
            excludeExtraneousValues: true,
        });
    }
};
exports.ActivityLogService = ActivityLogService;
exports.ActivityLogService = ActivityLogService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(activity_log_entity_1.ActivityLog)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ActivityLogService);
//# sourceMappingURL=activity-log.service.js.map