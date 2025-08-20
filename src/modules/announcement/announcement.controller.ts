import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { AnnouncementService } from './announcement.service';
import { AuthGuard } from '../../guards/auth.guard';
import { RoleGuard } from '../../guards/role.guard';
import { Roles } from '../../decorators/roles.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { AnnouncementVm, PaginatedAnnouncementVm } from './vms/announcement.vm';
import { UserRole } from '../../enums/user-role.enum';
import { User } from '../user/entities/user.entity';

@ApiTags('Announcements')
@Controller('announcements')
@UseGuards(AuthGuard, RoleGuard)
@ApiBearerAuth('JWT-auth')
export class AnnouncementController {
  constructor(private readonly announcementService: AnnouncementService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.HR, UserRole.MANAGER)
  @ApiOperation({ summary: 'Create announcement (Admin/HR/Manager only)' })
  @ApiResponse({
    status: 201,
    description: 'Announcement created successfully',
    type: AnnouncementVm,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - insufficient permissions',
  })
  async create(
    @Body() createAnnouncementDto: CreateAnnouncementDto,
    @CurrentUser() user: User,
  ): Promise<AnnouncementVm> {
    return this.announcementService.create(createAnnouncementDto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Get all announcements for current user' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @ApiResponse({
    status: 200,
    description: 'Announcements retrieved successfully',
    type: PaginatedAnnouncementVm,
  })
  async findAll(
    @CurrentUser() user: User,
    @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 10,
  ): Promise<PaginatedAnnouncementVm> {
    return this.announcementService.findAll(user, { page, limit });
  }
}