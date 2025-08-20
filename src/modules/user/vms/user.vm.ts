import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';
import { UserRole } from '../../../enums/user-role.enum';

export class UserVm {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  name: string;

  @ApiProperty()
  @Expose()
  email: string;

  @ApiProperty({ enum: UserRole })
  @Expose()
  role: UserRole;

  @ApiProperty()
  @Expose()
  department: string;

  @ApiProperty()
  @Expose()
  managerId: string;

  @ApiProperty({ type: () => UserVm })
  @Expose()
  @Transform(({ value }) => value ? { id: value.id, name: value.name, email: value.email } : null)
  manager: Partial<UserVm>;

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

  @ApiProperty()
  @Expose()
  active: boolean;

  @ApiProperty()
  @Expose()
  createdAt: Date;

  @ApiProperty()
  @Expose()
  updatedAt: Date;
}

export class PaginatedUserVm {
  @ApiProperty({ type: [UserVm] })
  @Expose()
  data: UserVm[];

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