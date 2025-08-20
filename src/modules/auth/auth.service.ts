import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../user/user.service';
import { ActivityLogService } from '../activity-log/activity-log.service';
import { PasswordUtil } from '../../utils/password.util';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { AuthResponseVm, UserInfoVm } from './vms/auth-response.vm';
import { JwtPayload } from '../../interfaces/jwt-payload.interface';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private activityLogService: ActivityLogService,
  ) {}

  async login(loginDto: LoginDto, ipAddress?: string): Promise<AuthResponseVm> {
    const { email, password } = loginDto;

    // Find user by email
    const user = await this.userService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Check if user is active
    if (!user.active) {
      throw new UnauthorizedException('Account is deactivated');
    }

    // Verify password
    const isPasswordValid = await PasswordUtil.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Generate tokens
    const tokens = await this.generateTokens(user.id, user.email, user.role);

    // Log activity
    await this.activityLogService.create({
      userId: user.id,
      action: 'LOGIN',
      details: 'User logged in successfully',
      ipAddress,
    });

    // Return response
    return plainToInstance(AuthResponseVm, {
      ...tokens,
      user: plainToInstance(UserInfoVm, {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
      }),
    });
  }

  async refreshToken(refreshTokenDto: RefreshTokenDto): Promise<AuthResponseVm> {
    const { refreshToken } = refreshTokenDto;

    try {
      const payload: JwtPayload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });

      const user = await this.userService.findById(payload.sub);
      if (!user || !user.active) {
        throw new UnauthorizedException('User not found or inactive');
      }

      // Generate new tokens
      const tokens = await this.generateTokens(user.id, user.email, user.role);

      return plainToInstance(AuthResponseVm, {
        ...tokens,
        user: plainToInstance(UserInfoVm, {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
        }),
      });
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string, ipAddress?: string): Promise<void> {
    await this.activityLogService.create({
      userId,
      action: 'LOGOUT',
      details: 'User logged out successfully',
      ipAddress,
    });
  }

  private async generateTokens(
    userId: string,
    email: string,
    role: string,
  ): Promise<{ accessToken: string; refreshToken: string; expiresIn: number }> {
    const payload: JwtPayload = {
      sub: userId,
      email,
      role: role as any,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_SECRET'),
        expiresIn: this.configService.get<string>('JWT_EXPIRES_IN'),
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES_IN'),
      }),
    ]);

    return {
      accessToken,
      refreshToken,
      expiresIn: 3600, // 1 hour
    };
  }
}