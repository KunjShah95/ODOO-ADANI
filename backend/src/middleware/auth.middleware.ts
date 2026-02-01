import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/envconfig.js";
import { Errors } from "../errors/common-errors.js";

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
    throw Errors.NoToken;
  }

  try {
    if (!env.jwtSecret) {
      throw new Error("JWT_SECRET environment variable is not configured");
    }
    const decoded = jwt.verify(token, env.jwtSecret) as any;
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    next();
  } catch (err) {
    throw Errors.InvalidToken;
  }
}

export function authorizeRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.userRole || !roles.includes(req.userRole)) {
      throw Errors.InsufficientPermissions;
    }
    next();
  };
}