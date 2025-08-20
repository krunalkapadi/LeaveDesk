"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeaveModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const leave_service_1 = require("./leave.service");
const leave_controller_1 = require("./leave.controller");
const leave_entity_1 = require("./entities/leave.entity");
const user_entity_1 = require("../user/entities/user.entity");
const email_module_1 = require("../email/email.module");
const activity_log_module_1 = require("../activity-log/activity-log.module");
const auth_module_1 = require("../auth/auth.module");
const user_module_1 = require("../user/user.module");
let LeaveModule = class LeaveModule {
};
exports.LeaveModule = LeaveModule;
exports.LeaveModule = LeaveModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([leave_entity_1.Leave, user_entity_1.User]),
            email_module_1.EmailModule,
            activity_log_module_1.ActivityLogModule,
            (0, common_1.forwardRef)(() => auth_module_1.AuthModule),
            (0, common_1.forwardRef)(() => user_module_1.UserModule),
        ],
        controllers: [leave_controller_1.LeaveController],
        providers: [leave_service_1.LeaveService],
    })
], LeaveModule);
//# sourceMappingURL=leave.module.js.map