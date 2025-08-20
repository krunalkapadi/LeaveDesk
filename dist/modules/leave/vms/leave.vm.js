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
exports.LeaveBalanceVm = exports.PaginatedLeaveVm = exports.LeaveVm = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const leave_status_enum_1 = require("../../../enums/leave-status.enum");
const leave_type_enum_1 = require("../../../enums/leave-type.enum");
class LeaveVm {
}
exports.LeaveVm = LeaveVm;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], LeaveVm.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], LeaveVm.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => Object }),
    (0, class_transformer_1.Expose)(),
    (0, class_transformer_1.Transform)(({ value }) => value ? {
        id: value.id,
        name: value.name,
        email: value.email,
        department: value.department
    } : null),
    __metadata("design:type", Object)
], LeaveVm.prototype, "user", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: leave_type_enum_1.LeaveType }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], LeaveVm.prototype, "leaveType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Date)
], LeaveVm.prototype, "startDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Date)
], LeaveVm.prototype, "endDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], LeaveVm.prototype, "totalDays", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], LeaveVm.prototype, "reason", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: leave_status_enum_1.LeaveStatus }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], LeaveVm.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], LeaveVm.prototype, "comments", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], LeaveVm.prototype, "approvedById", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => Object }),
    (0, class_transformer_1.Expose)(),
    (0, class_transformer_1.Transform)(({ value }) => value ? {
        id: value.id,
        name: value.name,
        email: value.email
    } : null),
    __metadata("design:type", Object)
], LeaveVm.prototype, "approvedBy", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Date)
], LeaveVm.prototype, "approvedAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Date)
], LeaveVm.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Date)
], LeaveVm.prototype, "updatedAt", void 0);
class PaginatedLeaveVm {
}
exports.PaginatedLeaveVm = PaginatedLeaveVm;
__decorate([
    (0, swagger_1.ApiProperty)({ type: [LeaveVm] }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Array)
], PaginatedLeaveVm.prototype, "data", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], PaginatedLeaveVm.prototype, "total", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], PaginatedLeaveVm.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], PaginatedLeaveVm.prototype, "limit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], PaginatedLeaveVm.prototype, "totalPages", void 0);
class LeaveBalanceVm {
}
exports.LeaveBalanceVm = LeaveBalanceVm;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], LeaveBalanceVm.prototype, "annualLeaveBalance", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], LeaveBalanceVm.prototype, "sickLeaveBalance", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], LeaveBalanceVm.prototype, "maternityLeaveBalance", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], LeaveBalanceVm.prototype, "paternityLeaveBalance", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], LeaveBalanceVm.prototype, "emergencyLeaveBalance", void 0);
//# sourceMappingURL=leave.vm.js.map