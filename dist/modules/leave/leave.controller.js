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
exports.LeaveController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const leave_service_1 = require("./leave.service");
const auth_guard_1 = require("../../guards/auth.guard");
const role_guard_1 = require("../../guards/role.guard");
const roles_decorator_1 = require("../../decorators/roles.decorator");
const current_user_decorator_1 = require("../../decorators/current-user.decorator");
const create_leave_dto_1 = require("./dto/create-leave.dto");
const query_leave_dto_1 = require("./dto/query-leave.dto");
const leave_vm_1 = require("./vms/leave.vm");
const user_role_enum_1 = require("../../enums/user-role.enum");
const user_entity_1 = require("../user/entities/user.entity");
let LeaveController = class LeaveController {
    constructor(leaveService) {
        this.leaveService = leaveService;
    }
    async create(createLeaveDto, user) {
        return this.leaveService.create(createLeaveDto, user);
    }
    async findCompanyLeaves(queryDto) {
        return this.leaveService.findAll(queryDto);
    }
    async findTeamLeaves(queryDto, user) {
        return this.leaveService.findTeamLeaves(user, queryDto);
    }
    async findMyLeaves(queryDto, user) {
        return this.leaveService.findMyLeaves(user, queryDto);
    }
    async getLeaveBalance(user) {
        return this.leaveService.getLeaveBalance(user);
    }
    async approve(id, updateStatusDto, user) {
        return this.leaveService.updateStatus(id, { ...updateStatusDto, status: 'approved' }, user);
    }
    async reject(id, updateStatusDto, user) {
        return this.leaveService.updateStatus(id, { ...updateStatusDto, status: 'rejected' }, user);
    }
    async cancel(id, user) {
        return this.leaveService.cancel(id, user);
    }
};
exports.LeaveController = LeaveController;
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.EMPLOYEE, user_role_enum_1.UserRole.MANAGER, user_role_enum_1.UserRole.HR),
    (0, swagger_1.ApiOperation)({ summary: 'Apply for leave' }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Leave request created successfully',
        type: leave_vm_1.LeaveVm,
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Bad request - validation error or insufficient balance',
    }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_leave_dto_1.CreateLeaveDto,
        user_entity_1.User]),
    __metadata("design:returntype", Promise)
], LeaveController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('company'),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.ADMIN, user_role_enum_1.UserRole.HR),
    (0, swagger_1.ApiOperation)({ summary: 'Get all company leaves (Admin/HR only)' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Company leaves retrieved successfully',
        type: leave_vm_1.PaginatedLeaveVm,
    }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_leave_dto_1.QueryLeaveDto]),
    __metadata("design:returntype", Promise)
], LeaveController.prototype, "findCompanyLeaves", null);
__decorate([
    (0, common_1.Get)('team'),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.MANAGER),
    (0, swagger_1.ApiOperation)({ summary: 'Get team leaves (Manager only)' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Team leaves retrieved successfully',
        type: leave_vm_1.PaginatedLeaveVm,
    }),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_leave_dto_1.QueryLeaveDto,
        user_entity_1.User]),
    __metadata("design:returntype", Promise)
], LeaveController.prototype, "findTeamLeaves", null);
__decorate([
    (0, common_1.Get)('my'),
    (0, swagger_1.ApiOperation)({ summary: 'Get current user leaves' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'User leaves retrieved successfully',
        type: leave_vm_1.PaginatedLeaveVm,
    }),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_leave_dto_1.QueryLeaveDto,
        user_entity_1.User]),
    __metadata("design:returntype", Promise)
], LeaveController.prototype, "findMyLeaves", null);
__decorate([
    (0, common_1.Get)('balance'),
    (0, swagger_1.ApiOperation)({ summary: 'Get current user leave balance' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Leave balance retrieved successfully',
        type: leave_vm_1.LeaveBalanceVm,
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_entity_1.User]),
    __metadata("design:returntype", Promise)
], LeaveController.prototype, "getLeaveBalance", null);
__decorate([
    (0, common_1.Patch)(':id/approve'),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.MANAGER, user_role_enum_1.UserRole.HR, user_role_enum_1.UserRole.ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Approve leave request' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Leave request ID' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Leave request approved successfully',
        type: leave_vm_1.LeaveVm,
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Leave request not found',
    }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, user_entity_1.User]),
    __metadata("design:returntype", Promise)
], LeaveController.prototype, "approve", null);
__decorate([
    (0, common_1.Patch)(':id/reject'),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.MANAGER, user_role_enum_1.UserRole.HR, user_role_enum_1.UserRole.ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Reject leave request' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Leave request ID' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Leave request rejected successfully',
        type: leave_vm_1.LeaveVm,
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Leave request not found',
    }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, user_entity_1.User]),
    __metadata("design:returntype", Promise)
], LeaveController.prototype, "reject", null);
__decorate([
    (0, common_1.Patch)(':id/cancel'),
    (0, swagger_1.ApiOperation)({ summary: 'Cancel leave request (before approval/rejection)' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Leave request ID' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Leave request cancelled successfully',
        type: leave_vm_1.LeaveVm,
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Leave request not found',
    }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, user_entity_1.User]),
    __metadata("design:returntype", Promise)
], LeaveController.prototype, "cancel", null);
exports.LeaveController = LeaveController = __decorate([
    (0, swagger_1.ApiTags)('Leaves'),
    (0, common_1.Controller)('leaves'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, role_guard_1.RoleGuard),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    __metadata("design:paramtypes", [leave_service_1.LeaveService])
], LeaveController);
//# sourceMappingURL=leave.controller.js.map