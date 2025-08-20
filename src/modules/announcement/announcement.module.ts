import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnnouncementService } from './announcement.service';
import { AnnouncementController } from './announcement.controller';
import { Announcement } from './entities/announcement.entity';
import { User } from '../user/entities/user.entity';
import { EmailModule } from '../email/email.module';
import { ActivityLogModule } from '../activity-log/activity-log.module';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Announcement, User]),
    EmailModule,
    ActivityLogModule,
    forwardRef(() => UserModule),
  ],
  controllers: [AnnouncementController],
  providers: [AnnouncementService],
})
export class AnnouncementModule {}