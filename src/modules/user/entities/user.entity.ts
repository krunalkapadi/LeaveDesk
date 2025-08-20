import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { UserRole } from '../../../enums/user-role.enum';
import { Leave } from '../../leave/entities/leave.entity';
import { Announcement } from '../../announcement/entities/announcement.entity';
import { ActivityLog } from '../../activity-log/entities/activity-log.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.EMPLOYEE,
  })
  role: UserRole;

  @Column({ nullable: true })
  department: string;

  @Column({ name: 'manager_id', nullable: true })
  managerId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'manager_id' })
  manager: User;

  @OneToMany(() => User, (user) => user.manager)
  subordinates: User[];

  @Column({ name: 'annual_leave_balance', default: 21 })
  annualLeaveBalance: number;

  @Column({ name: 'sick_leave_balance', default: 10 })
  sickLeaveBalance: number;

  @Column({ name: 'maternity_leave_balance', default: 90 })
  maternityLeaveBalance: number;

  @Column({ name: 'paternity_leave_balance', default: 15 })
  paternityLeaveBalance: number;

  @Column({ name: 'emergency_leave_balance', default: 5 })
  emergencyLeaveBalance: number;

  @Column({ default: true })
  active: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @OneToMany(() => Leave, (leave) => leave.user)
  leaves: Leave[];

  @OneToMany(() => Leave, (leave) => leave.approvedBy)
  approvedLeaves: Leave[];

  @OneToMany(() => Announcement, (announcement) => announcement.createdBy)
  announcements: Announcement[];

  @OneToMany(() => ActivityLog, (activityLog) => activityLog.user)
  activityLogs: ActivityLog[];
}