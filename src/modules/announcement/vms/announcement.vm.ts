import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';
import { UserRole } from '../../../enums/user-role.enum';

export class AnnouncementVm {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  createdById: string;

  @ApiProperty({ type: () => Object })
  @Expose()
  @Transform(({ value }) => value ? { 
    id: value.id, 
    name: value.name, 
    email: value.email,
    role: value.role 
  } : null)
  createdBy: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
  };

  @ApiProperty({ enum: UserRole })
  @Expose()
  targetRole: UserRole;

  @ApiProperty()
  @Expose()
  title: string;

  @ApiProperty()
  @Expose()
  message: string;

  @ApiProperty()
  @Expose()
  createdAt: Date;
}

export class PaginatedAnnouncementVm {
  @ApiProperty({ type: [AnnouncementVm] })
  @Expose()
  data: AnnouncementVm[];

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