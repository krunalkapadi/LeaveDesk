import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { ActivityLog } from './entities/activity-log.entity';
import { CreateActivityLogDto } from './dto/create-activity-log.dto';
import { ActivityLogVm, PaginatedActivityLogVm } from './vms/activity-log.vm';
import { PaginationOptions, PaginationResult } from '../../interfaces/pagination.interface';

@Injectable()
export class ActivityLogService {
  constructor(
    @InjectRepository(ActivityLog)
    private readonly activityLogRepository: Repository<ActivityLog>,
  ) {}

  async create(createActivityLogDto: CreateActivityLogDto): Promise<ActivityLog> {
    const activityLog = this.activityLogRepository.create(createActivityLogDto);
    return this.activityLogRepository.save(activityLog);
  }

  async findAll(options: PaginationOptions): Promise<PaginatedActivityLogVm> {
    const { page = 1, limit = 10 } = options;
    const skip = (page - 1) * limit;

    const [logs, total] = await this.activityLogRepository.findAndCount({
      relations: ['user'],
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    const result: PaginationResult<ActivityLog> = {
      data: logs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };

    return plainToInstance(PaginatedActivityLogVm, result, {
      excludeExtraneousValues: true,
    });
  }

  async findByUser(userId: string, options: PaginationOptions): Promise<PaginatedActivityLogVm> {
    const { page = 1, limit = 10 } = options;
    const skip = (page - 1) * limit;

    const [logs, total] = await this.activityLogRepository.findAndCount({
      where: { userId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    const result: PaginationResult<ActivityLog> = {
      data: logs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };

    return plainToInstance(PaginatedActivityLogVm, result, {
      excludeExtraneousValues: true,
    });
  }
}