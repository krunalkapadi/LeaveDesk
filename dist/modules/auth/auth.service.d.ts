import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../user/user.service';
import { ActivityLogService } from '../activity-log/activity-log.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { AuthResponseVm } from './vms/auth-response.vm';
export declare class AuthService {
    private userService;
    private jwtService;
    private configService;
    private activityLogService;
    constructor(userService: UserService, jwtService: JwtService, configService: ConfigService, activityLogService: ActivityLogService);
    login(loginDto: LoginDto, ipAddress?: string): Promise<AuthResponseVm>;
    refreshToken(refreshTokenDto: RefreshTokenDto): Promise<AuthResponseVm>;
    logout(userId: string, ipAddress?: string): Promise<void>;
    private generateTokens;
}
