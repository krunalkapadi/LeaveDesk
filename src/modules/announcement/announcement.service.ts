import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { Announcement } from './entities/announcement.entity';
import { User } from '../user/entities/user.entity';
import { EmailService } from '../email/email.service';
import { ActivityLogService } from '../activity-log/activity-log.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { AnnouncementVm, PaginatedAnnouncementVm } from './vms/announcement.vm';
import { UserRole } from '../../enums/user-role.enum';
import { PaginationOptions, PaginationResult } from '../../interfaces/pagination.interface';

@Injectable()
export class AnnouncementService {
  constructor(
    @InjectRepository(Announcement)
    private readonly announcementRepository: Repository<Announcement>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly emailService: EmailService,
    private readonly activityLogService: ActivityLogService,
  ) {}

  async create(
    createAnnouncementDto: CreateAnnouncementDto,
    createdBy: User,
  ): Promise<AnnouncementVm> {
    const { targetRole, title, message } = createAnnouncementDto;

    // Validate permissions
    this.validateAnnouncementPermissions(createdBy.role, targetRole);

    // Create announcement
    const announcement = this.announcementRepository.create({
      createdById: createdBy.id,
      targetRole,
      title,
      message,
    });

    const savedAnnouncement = await this.announcementRepository.save(announcement);

    // Get target users
    const targetUsers = await this.getTargetUsers(targetRole, createdBy);

    // Send emails to target users
    if (targetUsers.length > 0) {
      const emailAddresses = targetUsers.map(user => user.email);
      await this.emailService.sendAnnouncement(
        emailAddresses,
        title,
        message,
        createdBy.name,
      );
    }

    // Log activity
    await this.activityLogService.create({
      userId: createdBy.id,
      action: 'CREATE_ANNOUNCEMENT',
      details: `Created announcement "${title}" for ${targetRole} users`,
    });

    const announcementWithRelations = await this.announcementRepository.findOne({
      where: { id: savedAnnouncement.id },
      relations: ['createdBy'],
    });

    return plainToInstance(AnnouncementVm, announcementWithRelations, {
      excludeExtraneousValues: true,
    });
  }

  async findAll(
    user: User,
    options: PaginationOptions,
  ): Promise<PaginatedAnnouncementVm> {
    const { page = 1, limit = 10 } = options;
    const skip = (page - 1) * limit;

    // Users can see announcements targeted to their role or to everyone
    const targetRoles = [user.role];
    
    // HR and Admin can see all announcements
    if (user.role === UserRole.HR || user.role === UserRole.ADMIN) {
      targetRoles.push(
        UserRole.EMPLOYEE,
        UserRole.MANAGER,
        UserRole.HR,
        UserRole.ADMIN,
      );
    }

    const [announcements, total] = await this.announcementRepository.findAndCount({
      where: { targetRole: In(targetRoles) },
      relations: ['createdBy'],
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    const result: PaginationResult<Announcement> = {
      data: announcements,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };

    return plainToInstance(PaginatedAnnouncementVm, result, {
      excludeExtraneousValues: true,
    });
  }

  private validateAnnouncementPermissions(
    senderRole: UserRole,
    targetRole: UserRole,
  ): void {
    const permissions = {
      [UserRole.ADMIN]: [UserRole.HR, UserRole.MANAGER, UserRole.EMPLOYEE],
      [UserRole.HR]: [UserRole.MANAGER, UserRole.EMPLOYEE],
      [UserRole.MANAGER]: [UserRole.EMPLOYEE],
      [UserRole.EMPLOYEE]: [],
    };

    const allowedTargets = permissions[senderRole] || [];

    if (!allowedTargets.includes(targetRole)) {
      throw new Error(
        `${senderRole} cannot send announcements to ${targetRole} users`,
      );
    }
  }

  private async getTargetUsers(
    targetRole: UserRole,
    sender: User,
  ): Promise<User[]> {
    let whereCondition: any = { role: targetRole, active: true };

    // If sender is a manager, only get their subordinates
    if (sender.role === UserRole.MANAGER && targetRole === UserRole.EMPLOYEE) {
      whereCondition.managerId = sender.id;
    }

    return this.userRepository.find({
      where: whereCondition,
      select: ['id', 'email', 'name'],
    });
  }
}