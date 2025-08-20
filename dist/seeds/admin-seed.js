"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminSeed = void 0;
const user_entity_1 = require("../modules/user/entities/user.entity");
const user_role_enum_1 = require("../enums/user-role.enum");
const password_util_1 = require("../utils/password.util");
const defaults_constant_1 = require("../constants/defaults.constant");
class AdminSeed {
    async run(dataSource) {
        const userRepository = dataSource.getRepository(user_entity_1.User);
        const existingAdmin = await userRepository.findOne({
            where: { email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@company.com' },
        });
        if (existingAdmin) {
            console.log('Admin user already exists, skipping seed...');
            return;
        }
        const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@123';
        const hashedPassword = await password_util_1.PasswordUtil.hash(adminPassword);
        const admin = userRepository.create({
            name: 'System Administrator',
            email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@company.com',
            password: hashedPassword,
            role: user_role_enum_1.UserRole.ADMIN,
            department: 'IT',
            annualLeaveBalance: defaults_constant_1.DEFAULTS.LEAVE_BALANCE.ANNUAL,
            sickLeaveBalance: defaults_constant_1.DEFAULTS.LEAVE_BALANCE.SICK,
            maternityLeaveBalance: defaults_constant_1.DEFAULTS.LEAVE_BALANCE.MATERNITY,
            paternityLeaveBalance: defaults_constant_1.DEFAULTS.LEAVE_BALANCE.PATERNITY,
            emergencyLeaveBalance: defaults_constant_1.DEFAULTS.LEAVE_BALANCE.EMERGENCY,
            active: true,
        });
        await userRepository.save(admin);
        console.log('✅ Admin user created successfully!');
        console.log(`Email: ${admin.email}`);
        console.log(`Password: ${adminPassword}`);
    }
}
exports.AdminSeed = AdminSeed;
//# sourceMappingURL=admin-seed.js.map