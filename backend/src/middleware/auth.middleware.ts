import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/envconfig.js";
import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";
import { HTTP_STATUS } from "../errors/http-status.js";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
      userRole?: string;
    }
  }
}

export function authenticateToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    throw new AppError(
      "No token provided",
      HTTP_STATUS.UNAUTHORIZED,
      ErrorCode.UNAUTHORIZED
    );
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret || "secret") as any;
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    next();
  } catch (err) {
    throw new AppError(
      "Invalid token",
      HTTP_STATUS.UNAUTHORIZED,
      ErrorCode.UNAUTHORIZED
    );
  }
}

export function authorizeRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.userRole || !roles.includes(req.userRole)) {
      throw new AppError(
        "Insufficient permissions",
        HTTP_STATUS.UNAUTHORIZED,
        ErrorCode.UNAUTHORIZED
      );
    }
    next();
  };
}