// src/errors/error-codes.ts

export const ErrorCode = {
    // General
    INTERNAL_ERROR: "INTERNAL_ERROR",
    NOT_FOUND: "NOT_FOUND",
    VALIDATION_ERROR: "VALIDATION_ERROR",

    // Authentication
    UNAUTHORIZED: "UNAUTHORIZED",
    FORBIDDEN: "FORBIDDEN",

    // Conflict
    CONFLICT: "CONFLICT",
    DUPLICATE_ENTRY: "DUPLICATE_ENTRY",

    // ECO specific
    ECO_INVALID_STATE: "ECO_INVALID_STATE",
    ECO_ALREADY_APPROVED: "ECO_ALREADY_APPROVED",
} as const;

export type ErrorCodeType = (typeof ErrorCode)[keyof typeof ErrorCode];
