import { UserRole } from '../../../enums/user-role.enum';
export declare class CreateAnnouncementDto {
    targetRole: UserRole;
    title: string;
    message: string;
}
