"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const dotenv_1 = require("dotenv");
const database_config_1 = require("../config/database.config");
const admin_seed_1 = require("./admin-seed");
(0, dotenv_1.config)();
async function runSeeds() {
    try {
        await database_config_1.AppDataSource.initialize();
        console.log('🔌 Database connected');
        const adminSeed = new admin_seed_1.AdminSeed();
        await adminSeed.run(database_config_1.AppDataSource);
        console.log('🌱 All seeds completed successfully!');
    }
    catch (error) {
        console.error('❌ Error running seeds:', error);
    }
    finally {
        await database_config_1.AppDataSource.destroy();
        process.exit(0);
    }
}
runSeeds();
//# sourceMappingURL=run-seed.js.map