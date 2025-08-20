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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const user_service_1 = require("../user/user.service");
const activity_log_service_1 = require("../activity-log/activity-log.service");
const password_util_1 = require("../../utils/password.util");
const auth_response_vm_1 = require("./vms/auth-response.vm");
const class_transformer_1 = require("class-transformer");
let AuthService = class AuthService {
    constructor(userService, jwtService, configService, activityLogService) {
        this.userService = userService;
        this.jwtService = jwtService;
        this.configService = configService;
        this.activityLogService = activityLogService;
    }
    async login(loginDto, ipAddress) {
        const { email, password } = loginDto;
        const user = await this.userService.findByEmail(email);
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        if (!user.active) {
            throw new common_1.UnauthorizedException('Account is deactivated');
        }
        const isPasswordValid = await password_util_1.PasswordUtil.compare(password, user.password);
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        const tokens = await this.generateTokens(user.id, user.email, user.role);
        await this.activityLogService.create({
            userId: user.id,
            action: 'LOGIN',
            details: 'User logged in successfully',
            ipAddress,
        });
        return (0, class_transformer_1.plainToInstance)(auth_response_vm_1.AuthResponseVm, {
            ...tokens,
            user: (0, class_transformer_1.plainToInstance)(auth_response_vm_1.UserInfoVm, {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                department: user.department,
            }),
        });
    }
    async refreshToken(refreshTokenDto) {
        const { refreshToken } = refreshTokenDto;
        try {
            const payload = this.jwtService.verify(refreshToken, {
                secret: this.configService.get('JWT_REFRESH_SECRET'),
            });
            const user = await this.userService.findById(payload.sub);
            if (!user || !user.active) {
                throw new common_1.UnauthorizedException('User not found or inactive');
            }
            const tokens = await this.generateTokens(user.id, user.email, user.role);
            return (0, class_transformer_1.plainToInstance)(auth_response_vm_1.AuthResponseVm, {
                ...tokens,
                user: (0, class_transformer_1.plainToInstance)(auth_response_vm_1.UserInfoVm, {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    department: user.department,
                }),
            });
        }
        catch (error) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
    }
    async logout(userId, ipAddress) {
        await this.activityLogService.create({
            userId,
            action: 'LOGOUT',
            details: 'User logged out successfully',
            ipAddress,
        });
    }
    async generateTokens(userId, email, role) {
        const payload = {
            sub: userId,
            email,
            role: role,
        };
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, {
                secret: this.configService.get('JWT_SECRET'),
                expiresIn: this.configService.get('JWT_EXPIRES_IN'),
            }),
            this.jwtService.signAsync(payload, {
                secret: this.configService.get('JWT_REFRESH_SECRET'),
                expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN'),
            }),
        ]);
        return {
            accessToken,
            refreshToken,
            expiresIn: 3600,
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [user_service_1.UserService,
        jwt_1.JwtService,
        config_1.ConfigService,
        activity_log_service_1.ActivityLogService])
], AuthService);
//# sourceMappingURL=auth.service.js.map