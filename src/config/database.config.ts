import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions, TypeOrmOptionsFactory } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { User } from '../modules/user/entities/user.entity';
import { Leave } from '../modules/leave/entities/leave.entity';
import { Announcement } from '../modules/announcement/entities/announcement.entity';
import { ActivityLog } from '../modules/activity-log/entities/activity-log.entity';

@Injectable()
export class DatabaseConfig implements TypeOrmOptionsFactory {
  constructor(private configService: ConfigService) {}

  createTypeOrmOptions(): TypeOrmModuleOptions {
    return {
      type: 'postgres',
      host: this.configService.get<string>('DATABASE_HOST'),
      port: this.configService.get<number>('DATABASE_PORT'),
      username: this.configService.get<string>('DATABASE_USERNAME'),
      password: this.configService.get<string>('DATABASE_PASSWORD'),
      database: this.configService.get<string>('DATABASE_NAME'),
      entities: [User, Leave, Announcement, ActivityLog],
      migrations: ['src/migrations/**/*{.ts,.js}'],
      synchronize: true, // Set to false in production
      logging: this.configService.get<string>('NODE_ENV') === 'development',
    };
  }
}

// DataSource for migrations
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT) || 5432,
  username: process.env.DATABASE_USERNAME || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.DATABASE_NAME || 'leave_management',
  entities: [User, Leave, Announcement, ActivityLog],
  migrations: ['src/migrations/**/*{.ts,.js}'],
  synchronize: false,
});