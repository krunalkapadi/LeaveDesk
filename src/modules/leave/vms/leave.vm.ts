import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';
import { LeaveStatus } from '../../../enums/leave-status.enum';
import { LeaveType } from '../../../enums/leave-type.enum';

export class LeaveVm {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  userId: string;

  @ApiProperty({ type: () => Object })
  @Expose()
  @Transform(({ value }) => value ? { 
    id: value.id, 
    name: value.name, 
    email: value.email,
    department: value.department 
  } : null)
  user: {
    id: string;
    name: string;
    email: string;
    department: string;
  };

  @ApiProperty({ enum: LeaveType })
  @Expose()
  leaveType: LeaveType;

  @ApiProperty()
  @Expose()
  startDate: Date;

  @ApiProperty()
  @Expose()
  endDate: Date;

  @ApiProperty()
  @Expose()
  totalDays: number;

  @ApiProperty()
  @Expose()
  reason: string;

  @ApiProperty({ enum: LeaveStatus })
  @Expose()
  status: LeaveStatus;

  @ApiProperty()
  @Expose()
  comments: string;

  @ApiProperty()
  @Expose()
  approvedById: string;

  @ApiProperty({ type: () => Object })
  @Expose()
  @Transform(({ value }) => value ? { 
    id: value.id, 
    name: value.name, 
    email: value.email 
  } : null)
  approvedBy: {
    id: string;
    name: string;
    email: string;
  };

  @ApiProperty()
  @Expose()
  approvedAt: Date;

  @ApiProperty()
  @Expose()
  createdAt: Date;

  @ApiProperty()
  @Expose()
  updatedAt: Date;
}

export class PaginatedLeaveVm {
  @ApiProperty({ type: [LeaveVm] })
  @Expose()
  data: LeaveVm[];

  @ApiProperty()
  @Expose()
  total: number;

  @ApiProperty()
  @Expose()
  page: number;

  @ApiProperty()
  @Expose()
  limit: number;

  @ApiProperty()
  @Expose()
  totalPages: number;
}

export class LeaveBalanceVm {
  @ApiProperty()
  @Expose()
  annualLeaveBalance: number;

  @ApiProperty()
  @Expose()
  sickLeaveBalance: number;

  @ApiProperty()
  @Expose()
  maternityLeaveBalance: number;

  @ApiProperty()
  @Expose()
  paternityLeaveBalance: number;

  @ApiProperty()
  @Expose()
  emergencyLeaveBalance: number;
}