// src/middleware/async-error.middleware.ts

import { Request, Response, NextFunction, RequestHandler } from "express";

/**
 * Wraps async route handlers to automatically catch and forward errors to Express error middleware.
 */
export const asyncHandler = (
    fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
): RequestHandler => {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
