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
exports.QueryLeaveDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const leave_status_enum_1 = require("../../../enums/leave-status.enum");
const leave_type_enum_1 = require("../../../enums/leave-type.enum");
class QueryLeaveDto {
    constructor() {
        this.page = 1;
        this.limit = 10;
    }
}
exports.QueryLeaveDto = QueryLeaveDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        required: false,
        example: 1,
        description: 'Page number for pagination',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Transform)(({ value }) => parseInt(value)),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], QueryLeaveDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        required: false,
        example: 10,
        description: 'Number of items per page',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Transform)(({ value }) => parseInt(value)),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], QueryLeaveDto.prototype, "limit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        enum: leave_status_enum_1.LeaveStatus,
        required: false,
        description: 'Filter by leave status',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(leave_status_enum_1.LeaveStatus),
    __metadata("design:type", String)
], QueryLeaveDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        enum: leave_type_enum_1.LeaveType,
        required: false,
        description: 'Filter by leave type',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(leave_type_enum_1.LeaveType),
    __metadata("design:type", String)
], QueryLeaveDto.prototype, "leaveType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        required: false,
        description: 'Filter by user ID',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], QueryLeaveDto.prototype, "userId", void 0);
//# sourceMappingURL=query-leave.dto.js.map