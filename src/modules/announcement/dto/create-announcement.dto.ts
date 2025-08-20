import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { UserRole } from '../../../enums/user-role.enum';

export class CreateAnnouncementDto {
  @ApiProperty({
    enum: UserRole,
    example: UserRole.EMPLOYEE,
    description: 'Target role for the announcement',
  })
  @IsEnum(UserRole)
  targetRole: UserRole;

  @ApiProperty({
    example: 'Important Policy Update',
    description: 'Title of the announcement',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    example: 'Please be informed that the leave policy has been updated...',
    description: 'Message content of the announcement',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  message: string;
}