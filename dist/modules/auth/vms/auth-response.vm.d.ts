import { UserRole } from '../../../enums/user-role.enum';
export declare class UserInfoVm {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    department: string;
}
export declare class AuthResponseVm {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    user: UserInfoVm;
}
