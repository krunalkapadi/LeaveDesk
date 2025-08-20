import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { AuthResponseVm } from './vms/auth-response.vm';
import { User } from '../user/entities/user.entity';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(loginDto: LoginDto, req: any): Promise<AuthResponseVm>;
    refreshToken(refreshTokenDto: RefreshTokenDto): Promise<AuthResponseVm>;
    logout(user: User, req: any): Promise<void>;
}
