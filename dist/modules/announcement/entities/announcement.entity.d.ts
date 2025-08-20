import { UserRole } from '../../../enums/user-role.enum';
import { User } from '../../user/entities/user.entity';
export declare class Announcement {
    id: string;
    createdById: string;
    createdBy: User;
    targetRole: UserRole;
    title: string;
    message: string;
    createdAt: Date;
}
