// src/middleware/error-handler.middleware.ts

import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/app-error.js";
import { HTTP_STATUS } from "../errors/http-status.js";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      message: err.message,
      code: err.errorCode
    });
  }

  return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
    message: "Internal Server Error"
  });
}
