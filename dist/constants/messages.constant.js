"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MESSAGES = void 0;
exports.MESSAGES = {
    AUTH: {
        INVALID_CREDENTIALS: 'Invalid email or password',
        TOKEN_INVALID: 'Invalid or expired token',
        UNAUTHORIZED: 'Unauthorized access',
        FORBIDDEN: 'Forbidden: Insufficient permissions',
    },
    USER: {
        NOT_FOUND: 'User not found',
        EMAIL_EXISTS: 'Email already exists',
        CREATED: 'User created successfully',
        UPDATED: 'User updated successfully',
        DELETED: 'User deleted successfully',
        CREDENTIALS_SENT: 'Login credentials sent to user email',
    },
    LEAVE: {
        NOT_FOUND: 'Leave request not found',
        CREATED: 'Leave request submitted successfully',
        APPROVED: 'Leave request approved',
        REJECTED: 'Leave request rejected',
        CANCELLED: 'Leave request cancelled',
        CANNOT_MODIFY: 'Cannot modify leave request after approval/rejection',
        INSUFFICIENT_BALANCE: 'Insufficient leave balance',
    },
    ANNOUNCEMENT: {
        CREATED: 'Announcement created and sent successfully',
        NOT_FOUND: 'Announcement not found',
    },
    VALIDATION: {
        REQUIRED: 'This field is required',
        INVALID_EMAIL: 'Invalid email format',
        MIN_LENGTH: 'Minimum length is',
        MAX_LENGTH: 'Maximum length is',
    },
};
//# sourceMappingURL=messages.constant.js.map