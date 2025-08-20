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
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = void 0;
const typeorm_1 = require("typeorm");
const user_role_enum_1 = require("../../../enums/user-role.enum");
const leave_entity_1 = require("../../leave/entities/leave.entity");
const announcement_entity_1 = require("../../announcement/entities/announcement.entity");
const activity_log_entity_1 = require("../../activity-log/entities/activity-log.entity");
let User = class User {
};
exports.User = User;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], User.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], User.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true }),
    __metadata("design:type", String)
], User.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], User.prototype, "password", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: user_role_enum_1.UserRole,
        default: user_role_enum_1.UserRole.EMPLOYEE,
    }),
    __metadata("design:type", String)
], User.prototype, "role", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], User.prototype, "department", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'manager_id', nullable: true }),
    __metadata("design:type", String)
], User.prototype, "managerId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => User, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'manager_id' }),
    __metadata("design:type", User)
], User.prototype, "manager", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => User, (user) => user.manager),
    __metadata("design:type", Array)
], User.prototype, "subordinates", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'annual_leave_balance', default: 21 }),
    __metadata("design:type", Number)
], User.prototype, "annualLeaveBalance", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sick_leave_balance', default: 10 }),
    __metadata("design:type", Number)
], User.prototype, "sickLeaveBalance", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'maternity_leave_balance', default: 90 }),
    __metadata("design:type", Number)
], User.prototype, "maternityLeaveBalance", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'paternity_leave_balance', default: 15 }),
    __metadata("design:type", Number)
], User.prototype, "paternityLeaveBalance", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'emergency_leave_balance', default: 5 }),
    __metadata("design:type", Number)
], User.prototype, "emergencyLeaveBalance", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: true }),
    __metadata("design:type", Boolean)
], User.prototype, "active", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], User.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], User.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => leave_entity_1.Leave, (leave) => leave.user),
    __metadata("design:type", Array)
], User.prototype, "leaves", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => leave_entity_1.Leave, (leave) => leave.approvedBy),
    __metadata("design:type", Array)
], User.prototype, "approvedLeaves", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => announcement_entity_1.Announcement, (announcement) => announcement.createdBy),
    __metadata("design:type", Array)
], User.prototype, "announcements", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => activity_log_entity_1.ActivityLog, (activityLog) => activityLog.user),
    __metadata("design:type", Array)
], User.prototype, "activityLogs", void 0);
exports.User = User = __decorate([
    (0, typeorm_1.Entity)('users')
], User);
//# sourceMappingURL=user.entity.js.map