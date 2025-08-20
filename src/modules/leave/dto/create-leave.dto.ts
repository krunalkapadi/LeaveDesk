import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsString,
  IsDateString,
  MinLength,
} from 'class-validator';
import { LeaveType } from '../../../enums/leave-type.enum';

export class CreateLeaveDto {
  @ApiProperty({
    enum: LeaveType,
    example: LeaveType.ANNUAL,
    description: 'Type of leave being requested',
  })
  @IsEnum(LeaveType)
  leaveType: LeaveType;

  @ApiProperty({
    example: '2024-03-01',
    description: 'Start date of the leave (YYYY-MM-DD)',
  })
  @IsDateString()
  @IsNotEmpty()
  startDate: string;

  @ApiProperty({
    example: '2024-03-03',
    description: 'End date of the leave (YYYY-MM-DD)',
  })
  @IsDateString()
  @IsNotEmpty()
  endDate: string;

  @ApiProperty({
    example: 'Family vacation',
    description: 'Reason for the leave request',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  reason: string;
}