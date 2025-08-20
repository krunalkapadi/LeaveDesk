import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';
import { UserVm, PaginatedUserVm } from './vms/user.vm';
import { User } from './entities/user.entity';
export declare class UserController {
    private readonly userService;
    constructor(userService: UserService);
    create(createUserDto: CreateUserDto, currentUser: User): Promise<UserVm>;
    findAll(queryDto: QueryUserDto): Promise<PaginatedUserVm>;
    getSubordinates(currentUser: User): Promise<UserVm[]>;
    findOne(id: string): Promise<UserVm>;
    update(id: string, updateUserDto: UpdateUserDto, currentUser: User): Promise<UserVm>;
    remove(id: string, currentUser: User): Promise<void>;
}
