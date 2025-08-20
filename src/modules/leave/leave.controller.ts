import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { LeaveService } from './leave.service';
import { AuthGuard } from '../../guards/auth.guard';
import { RoleGuard } from '../../guards/role.guard';
import { Roles } from '../../decorators/roles.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { CreateLeaveDto } from './dto/create-leave.dto';
import { UpdateLeaveStatusDto } from './dto/update-leave-status.dto';
import { QueryLeaveDto } from './dto/query-leave.dto';
import { LeaveVm, PaginatedLeaveVm, LeaveBalanceVm } from './vms/leave.vm';
import { UserRole } from '../../enums/user-role.enum';
import { User } from '../user/entities/user.entity';

@ApiTags('Leaves')
@Controller('leaves')
@UseGuards(AuthGuard, RoleGuard)
@ApiBearerAuth('JWT-auth')
export class LeaveController {
  constructor(private readonly leaveService: LeaveService) {}

  @Post()
  @Roles(UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR)
  @ApiOperation({ summary: 'Apply for leave' })
  @ApiResponse({
    status: 201,
    description: 'Leave request created successfully',
    type: LeaveVm,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - validation error or insufficient balance',
  })
  async create(
    @Body() createLeaveDto: CreateLeaveDto,
    @CurrentUser() user: User,
  ): Promise<LeaveVm> {
    return this.leaveService.create(createLeaveDto, user);
  }

  @Get('company')
  @Roles(UserRole.ADMIN, UserRole.HR)
  @ApiOperation({ summary: 'Get all company leaves (Admin/HR only)' })
  @ApiResponse({
    status: 200,
    description: 'Company leaves retrieved successfully',
    type: PaginatedLeaveVm,
  })
  async findCompanyLeaves(@Query() queryDto: QueryLeaveDto): Promise<PaginatedLeaveVm> {
    return this.leaveService.findAll(queryDto);
  }

  @Get('team')
  @Roles(UserRole.MANAGER)
  @ApiOperation({ summary: 'Get team leaves (Manager only)' })
  @ApiResponse({
    status: 200,
    description: 'Team leaves retrieved successfully',
    type: PaginatedLeaveVm,
  })
  async findTeamLeaves(
    @Query() queryDto: QueryLeaveDto,
    @CurrentUser() user: User,
  ): Promise<PaginatedLeaveVm> {
    return this.leaveService.findTeamLeaves(user, queryDto);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get current user leaves' })
  @ApiResponse({
    status: 200,
    description: 'User leaves retrieved successfully',
    type: PaginatedLeaveVm,
  })
  async findMyLeaves(
    @Query() queryDto: QueryLeaveDto,
    @CurrentUser() user: User,
  ): Promise<PaginatedLeaveVm> {
    return this.leaveService.findMyLeaves(user, queryDto);
  }

  @Get('balance')
  @ApiOperation({ summary: 'Get current user leave balance' })
  @ApiResponse({
    status: 200,
    description: 'Leave balance retrieved successfully',
    type: LeaveBalanceVm,
  })
  async getLeaveBalance(@CurrentUser() user: User): Promise<LeaveBalanceVm> {
    return this.leaveService.getLeaveBalance(user);
  }

  @Patch(':id/approve')
  @Roles(UserRole.MANAGER, UserRole.HR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Approve leave request' })
  @ApiParam({ name: 'id', description: 'Leave request ID' })
  @ApiResponse({
    status: 200,
    description: 'Leave request approved successfully',
    type: LeaveVm,
  })
  @ApiResponse({
    status: 404,
    description: 'Leave request not found',
  })
  async approve(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateStatusDto: Omit<UpdateLeaveStatusDto, 'status'>,
    @CurrentUser() user: User,
  ): Promise<LeaveVm> {
    return this.leaveService.updateStatus(
      id,
      { ...updateStatusDto, status: 'approved' as any },
      user,
    );
  }

  @Patch(':id/reject')
  @Roles(UserRole.MANAGER, UserRole.HR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Reject leave request' })
  @ApiParam({ name: 'id', description: 'Leave request ID' })
  @ApiResponse({
    status: 200,
    description: 'Leave request rejected successfully',
    type: LeaveVm,
  })
  @ApiResponse({
    status: 404,
    description: 'Leave request not found',
  })
  async reject(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateStatusDto: Omit<UpdateLeaveStatusDto, 'status'>,
    @CurrentUser() user: User,
  ): Promise<LeaveVm> {
    return this.leaveService.updateStatus(
      id,
      { ...updateStatusDto, status: 'rejected' as any },
      user,
    );
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel leave request (before approval/rejection)' })
  @ApiParam({ name: 'id', description: 'Leave request ID' })
  @ApiResponse({
    status: 200,
    description: 'Leave request cancelled successfully',
    type: LeaveVm,
  })
  @ApiResponse({
    status: 404,
    description: 'Leave request not found',
  })
  async cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ): Promise<LeaveVm> {
    return this.leaveService.cancel(id, user);
  }
}