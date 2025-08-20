"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DateUtil = void 0;
class DateUtil {
    static calculateDays(startDate, endDate) {
        const timeDiff = endDate.getTime() - startDate.getTime();
        return Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
    }
    static isWeekend(date) {
        const day = date.getDay();
        return day === 0 || day === 6;
    }
    static getWorkingDays(startDate, endDate) {
        let workingDays = 0;
        const current = new Date(startDate);
        while (current <= endDate) {
            if (!this.isWeekend(current)) {
                workingDays++;
            }
            current.setDate(current.getDate() + 1);
        }
        return workingDays;
    }
    static formatDate(date) {
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    }
}
exports.DateUtil = DateUtil;
//# sourceMappingURL=date.util.js.map