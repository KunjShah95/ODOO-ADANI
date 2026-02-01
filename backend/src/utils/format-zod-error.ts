// src/utils/format-zod-error.ts

import { ZodError, ZodIssue } from "zod";

/**
 * Formats a ZodError into a user-friendly array of error messages
 */
export const formatZodError = (error: ZodError): string[] => {
    return error.issues.map((issue: ZodIssue) => {
        const path = issue.path.join(".");
        return path ? `${path}: ${issue.message}` : issue.message;
    });
};
