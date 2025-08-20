import { CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../modules/user/user.service';
export declare class AuthGuard implements CanActivate {
    private jwtService;
    private configService;
    private userService;
    constructor(jwtService: JwtService, configService: ConfigService, userService: UserService);
    canActivate(context: ExecutionContext): Promise<boolean>;
    private extractTokenFromHeader;
}
