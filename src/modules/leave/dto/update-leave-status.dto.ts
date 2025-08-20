import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { LeaveStatus } from '../../../enums/leave-status.enum';

export class UpdateLeaveStatusDto {
  @ApiProperty({
    enum: [LeaveStatus.APPROVED, LeaveStatus.REJECTED],
    example: LeaveStatus.APPROVED,
    description: 'New status for the leave request',
  })
  @IsEnum([LeaveStatus.APPROVED, LeaveStatus.REJECTED])
  status: LeaveStatus.APPROVED | LeaveStatus.REJECTED;

  @ApiProperty({
    example: 'Approved for the requested dates',
    description: 'Comments about the status change (required for rejection)',
    required: false,
  })
  @IsOptional()
  @IsString()
  comments?: string;
}