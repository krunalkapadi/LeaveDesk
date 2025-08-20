import { UserRole } from '../../../enums/user-role.enum';
export declare class QueryUserDto {
    page?: number;
    limit?: number;
    role?: UserRole;
    department?: string;
    search?: string;
}
