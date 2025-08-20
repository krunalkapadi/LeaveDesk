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
exports.UpdateLeaveStatusDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const leave_status_enum_1 = require("../../../enums/leave-status.enum");
class UpdateLeaveStatusDto {
}
exports.UpdateLeaveStatusDto = UpdateLeaveStatusDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        enum: [leave_status_enum_1.LeaveStatus.APPROVED, leave_status_enum_1.LeaveStatus.REJECTED],
        example: leave_status_enum_1.LeaveStatus.APPROVED,
        description: 'New status for the leave request',
    }),
    (0, class_validator_1.IsEnum)([leave_status_enum_1.LeaveStatus.APPROVED, leave_status_enum_1.LeaveStatus.REJECTED]),
    __metadata("design:type", String)
], UpdateLeaveStatusDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Approved for the requested dates',
        description: 'Comments about the status change (required for rejection)',
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateLeaveStatusDto.prototype, "comments", void 0);
//# sourceMappingURL=update-leave-status.dto.js.map