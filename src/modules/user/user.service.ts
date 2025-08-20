import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { User } from './entities/user.entity';
import { EmailService } from '../email/email.service';
import { ActivityLogService } from '../activity-log/activity-log.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';
import { UserVm, PaginatedUserVm } from './vms/user.vm';
import { UserRole } from '../../enums/user-role.enum';
import { PasswordUtil } from '../../utils/password.util';
import { MESSAGES } from '../../constants/messages.constant';
import { DEFAULTS } from '../../constants/defaults.constant';
import { PaginationResult } from '../../interfaces/pagination.interface';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly emailService: EmailService,
    private readonly activityLogService: ActivityLogService,
  ) {}

  async create(createUserDto: CreateUserDto, createdBy?: User): Promise<UserVm> {
    // Check if email already exists
    const existingUser = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new BadRequestException(MESSAGES.USER.EMAIL_EXISTS);
    }

    // Validate role permissions
    this.validateRoleCreationPermissions(createdBy?.role, createUserDto.role);

    // Generate password if not provided
    const password = createUserDto.password || PasswordUtil.generate();
    const hashedPassword = await PasswordUtil.hash(password);

    // Validate manager assignment
    if (createUserDto.managerId) {
      const manager = await this.userRepository.findOne({
        where: { id: createUserDto.managerId },
      });

      if (!manager) {
        throw new BadRequestException('Manager not found');
      }

      if (manager.role !== UserRole.MANAGER && manager.role !== UserRole.HR) {
        throw new BadRequestException('Manager must have MANAGER or HR role');
      }
    }

    // Create user
    const user = this.userRepository.create({
      ...createUserDto,
      password: hashedPassword,
      annualLeaveBalance: DEFAULTS.LEAVE_BALANCE.ANNUAL,
      sickLeaveBalance: DEFAULTS.LEAVE_BALANCE.SICK,
      maternityLeaveBalance: DEFAULTS.LEAVE_BALANCE.MATERNITY,
      paternityLeaveBalance: DEFAULTS.LEAVE_BALANCE.PATERNITY,
      emergencyLeaveBalance: DEFAULTS.LEAVE_BALANCE.EMERGENCY,
    });

    const savedUser = await this.userRepository.save(user);

    // Send credentials email
    await this.emailService.sendUserCredentials(
      savedUser.email,
      savedUser.name,
      password,
    );

    // Log activity
    if (createdBy) {
      await this.activityLogService.create({
        userId: createdBy.id,
        action: 'CREATE_USER',
        details: `Created user: ${savedUser.name} (${savedUser.role})`,
      });
    }

    return plainToInstance(UserVm, savedUser, { excludeExtraneousValues: true });
  }

  async findAll(queryDto: QueryUserDto): Promise<PaginatedUserVm> {
    const { page, limit, role, department, search } = queryDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.manager', 'manager')
      .select([
        'user',
        'manager.id',
        'manager.name',
        'manager.email',
      ]);

    // Apply filters
    if (role) {
      queryBuilder.andWhere('user.role = :role', { role });
    }

    if (department) {
      queryBuilder.andWhere('user.department ILIKE :department', {
        department: `%${department}%`,
      });
    }

    if (search) {
      queryBuilder.andWhere(
        '(user.name ILIKE :search OR user.email ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Get total count
    const total = await queryBuilder.getCount();

    // Apply pagination
    const users = await queryBuilder
      .skip(skip)
      .take(limit)
      .getMany();

    const result: PaginationResult<User> = {
      data: users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };

    return plainToInstance(PaginatedUserVm, result, {
      excludeExtraneousValues: true,
    });
  }

  async findById(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['manager', 'subordinates'],
    });

    if (!user) {
      throw new NotFoundException(MESSAGES.USER.NOT_FOUND);
    }

    return user;
  }

  async findByEmail(email: string): Promise<User> {
    return this.userRepository.findOne({
      where: { email },
      relations: ['manager'],
    });
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
    updatedBy?: User,
  ): Promise<UserVm> {
    const user = await this.findById(id);

    // Validate manager assignment
    if (updateUserDto.managerId) {
      const manager = await this.userRepository.findOne({
        where: { id: updateUserDto.managerId },
      });

      if (!manager) {
        throw new BadRequestException('Manager not found');
      }

      if (manager.role !== UserRole.MANAGER && manager.role !== UserRole.HR) {
        throw new BadRequestException('Manager must have MANAGER or HR role');
      }
    }

    // Hash password if provided
    if (updateUserDto.password) {
      updateUserDto.password = await PasswordUtil.hash(updateUserDto.password);
    }

    await this.userRepository.update(id, updateUserDto);

    // Log activity
    if (updatedBy) {
      await this.activityLogService.create({
        userId: updatedBy.id,
        action: 'UPDATE_USER',
        details: `Updated user: ${user.name}`,
      });
    }

    const updatedUser = await this.findById(id);
    return plainToInstance(UserVm, updatedUser, {
      excludeExtraneousValues: true,
    });
  }

  async remove(id: string, removedBy?: User): Promise<void> {
    const user = await this.findById(id);

    // Cannot delete admin if it's the last admin
    if (user.role === UserRole.ADMIN) {
      const adminCount = await this.userRepository.count({
        where: { role: UserRole.ADMIN, active: true },
      });

      if (adminCount <= 1) {
        throw new BadRequestException(
          'Cannot delete the last active admin user',
        );
      }
    }

    await this.userRepository.delete(id);

    // Log activity
    if (removedBy) {
      await this.activityLogService.create({
        userId: removedBy.id,
        action: 'DELETE_USER',
        details: `Deleted user: ${user.name} (${user.role})`,
      });
    }
  }

  async getSubordinates(managerId: string): Promise<UserVm[]> {
    const subordinates = await this.userRepository.find({
      where: { managerId },
      relations: ['manager'],
    });

    return plainToInstance(UserVm, subordinates, {
      excludeExtraneousValues: true,
    });
  }

  private validateRoleCreationPermissions(
    creatorRole?: UserRole,
    targetRole?: UserRole,
  ): void {
    if (!creatorRole) return;

    const permissions = {
      [UserRole.ADMIN]: [UserRole.HR, UserRole.MANAGER, UserRole.EMPLOYEE],
      [UserRole.HR]: [UserRole.MANAGER, UserRole.EMPLOYEE],
      [UserRole.MANAGER]: [],
      [UserRole.EMPLOYEE]: [],
    };

    const allowedRoles = permissions[creatorRole] || [];

    if (!allowedRoles.includes(targetRole)) {
      throw new ForbiddenException(
        `${creatorRole} cannot create users with role ${targetRole}`,
      );
    }
  }
}