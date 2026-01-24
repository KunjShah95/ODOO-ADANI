// src/errors/app-error.ts

import { ErrorCode } from "./error-codes.js";

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number,
    public errorCode: ErrorCode,
    public isOperational = true
  ) {
    super(message);
  }
}
