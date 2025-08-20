import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';

export class ActivityLogVm {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  userId: string;

  @ApiProperty({ type: () => Object })
  @Expose()
  @Transform(({ value }) => value ? { id: value.id, name: value.name, email: value.email } : null)
  user: {
    id: string;
    name: string;
    email: string;
  };

  @ApiProperty()
  @Expose()
  action: string;

  @ApiProperty()
  @Expose()
  details: string;

  @ApiProperty()
  @Expose()
  ipAddress: string;

  @ApiProperty()
  @Expose()
  createdAt: Date;
}

export class PaginatedActivityLogVm {
  @ApiProperty({ type: [ActivityLogVm] })
  @Expose()
  data: ActivityLogVm[];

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