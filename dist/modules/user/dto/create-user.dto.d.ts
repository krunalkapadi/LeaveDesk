import { UserRole } from '../../../enums/user-role.enum';
export declare class CreateUserDto {
    name: string;
    email: string;
    role: UserRole;
    department?: string;
    managerId?: string;
    password?: string;
}
