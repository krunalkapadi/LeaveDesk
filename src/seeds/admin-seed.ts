import { DataSource } from 'typeorm';
import { User } from '../modules/user/entities/user.entity';
import { UserRole } from '../enums/user-role.enum';
import { PasswordUtil } from '../utils/password.util';
import { DEFAULTS } from '../constants/defaults.constant';

export class AdminSeed {
  public async run(dataSource: DataSource): Promise<void> {
    const userRepository = dataSource.getRepository(User);

    // Check if admin already exists
    const existingAdmin = await userRepository.findOne({
      where: { email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@company.com' },
    });

    if (existingAdmin) {
      console.log('Admin user already exists, skipping seed...');
      return;
    }

    // Create default admin user
    const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@123';
    const hashedPassword = await PasswordUtil.hash(adminPassword);

    const admin = userRepository.create({
      name: 'System Administrator',
      email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@company.com',
      password: hashedPassword,
      role: UserRole.ADMIN,
      department: 'IT',
      annualLeaveBalance: DEFAULTS.LEAVE_BALANCE.ANNUAL,
      sickLeaveBalance: DEFAULTS.LEAVE_BALANCE.SICK,
      maternityLeaveBalance: DEFAULTS.LEAVE_BALANCE.MATERNITY,
      paternityLeaveBalance: DEFAULTS.LEAVE_BALANCE.PATERNITY,
      emergencyLeaveBalance: DEFAULTS.LEAVE_BALANCE.EMERGENCY,
      active: true,
    });

    await userRepository.save(admin);

    console.log('✅ Admin user created successfully!');
    console.log(`Email: ${admin.email}`);
    console.log(`Password: ${adminPassword}`);
  }
}