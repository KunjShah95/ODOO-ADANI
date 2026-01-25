// src/errors/common-errors.ts

import { AppError } from "./app-error.js";
import { ErrorCode } from "./error-codes.js";
import { HTTP_STATUS } from "./http-status.js";

// Base error classes for common error patterns
export class NotFoundError extends AppError {
  constructor(message: string = "Resource not found") {
    super(message, HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = "Unauthorized") {
    super(message, HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = "Conflict") {
    super(message, HTTP_STATUS.CONFLICT, ErrorCode.CONFLICT);
  }
}

export class ValidationError extends AppError {
  constructor(message: string = "Validation error") {
    super(message, HTTP_STATUS.BAD_REQUEST, ErrorCode.VALIDATION_ERROR);
  }
}

// Factory functions for creating errors with custom messages
export const createNotFoundError = (resource: string) =>
  new NotFoundError(`${resource} not found`);

export const createConflictError = (message: string) =>
  new ConflictError(message);

export const createValidationError = (message: string) =>
  new ValidationError(message);

// Specific error instances for common use cases
export const Errors = {
  // Authentication errors
  InvalidCredentials: new UnauthorizedError("Invalid email or password"),
  EmailAlreadyExists: new ConflictError("Email already exists"),

  NoToken: new UnauthorizedError("No token provided"),
  InvalidToken: new UnauthorizedError("Invalid token"),
  InsufficientPermissions: new UnauthorizedError("Insufficient permissions"),
  CannotUpdateOtherUsersECOs: new UnauthorizedError("Cannot update other users' ECOs"),

  // Not found errors
  UserNotFound: new NotFoundError("User not found"),
  ProductNotFound: new NotFoundError("Product not found"),
  BOMNotFound: new NotFoundError("BOM not found"),
  ECONotFound: new NotFoundError("ECO not found"),
  StageConfigNotFound: new NotFoundError("Stage config not found"),
  ApprovalRuleNotFound: new NotFoundError("Approval rule not found"),

  // Conflict errors
  ProductExists: new ConflictError("Product with this name already exists"),
  BOMReferenceExists: new ConflictError("A BOM with this reference already exists"),
  StageNameExists: new ConflictError("Stage with this name already exists"),
  SequenceInUse: (sequence: number) => new ConflictError(`Sequence ${sequence} already in use`),
  CannotDeleteStageWithActiveECOs: new ConflictError("Cannot delete stage with active ECOs"),

  // Validation errors
  CanOnlyUpdateECOsInNewStage: new ValidationError("Can only update ECOs in NEW stage"),
  ECOAlreadyInFinalStage: new ValidationError("ECO is already in final stage"),
  OnlyEngineersCanSubmitECOs: new UnauthorizedError("Only engineers can submit ECOs for approval"),
  OnlyApproversCanApproveECOs: new UnauthorizedError("Only approvers can approve or reject ECOs"),
  CanOnlySubmitECOsInNewStage: new ValidationError("Can only submit ECOs in NEW stage"),
  CanOnlyApproveECOsInApprovalStage: new ValidationError("Can only approve/reject ECOs in APPROVAL_1 stage"),
  OneOrMoreStageIDsNotFound: new NotFoundError("One or more stage IDs not found"),
  DuplicateSequences: new ValidationError("Duplicate sequences provided"),
  MissingRefreshToken: new ValidationError("Missing refresh token"),
  RefreshTokenRevoked: new UnauthorizedError("Refresh token revoked"),
  InvalidRefreshToken: new UnauthorizedError("Invalid refresh token"),
} as const;
