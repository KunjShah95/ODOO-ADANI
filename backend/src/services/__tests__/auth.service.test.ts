import { AppError } from '../../errors/app-error';
import { ErrorCode } from '../../errors/error-codes';
import { HTTP_STATUS } from '../../errors/http-status';

describe('Auth Service - Error Handling', () => {
  describe('AppError', () => {
    it('should create AppError with correct properties', () => {
      const error = new AppError(
        'Test error',
        HTTP_STATUS.UNAUTHORIZED,
        ErrorCode.UNAUTHORIZED
      );

      expect(error.message).toBe('Test error');
      expect(error.statusCode).toBe(401);
      expect(error.errorCode).toBe(ErrorCode.UNAUTHORIZED);
      expect(error.isOperational).toBe(true);
    });

    it('should throw AppError for invalid credentials', () => {
      const error = new AppError(
        'Invalid email or password',
        HTTP_STATUS.UNAUTHORIZED,
        ErrorCode.UNAUTHORIZED
      );

      expect(() => {
        throw error;
      }).toThrow('Invalid email or password');
    });

    it('should throw AppError with correct error code', () => {
      const error = new AppError(
        'User not found',
        HTTP_STATUS.NOT_FOUND,
        ErrorCode.NOT_FOUND
      );

      expect(error.errorCode).toBe(ErrorCode.NOT_FOUND);
      expect(error.statusCode).toBe(404);
    });
  });

  describe('Error Codes', () => {
    it('should have all required error codes', () => {
      expect(ErrorCode.VALIDATION_ERROR).toBe('VALIDATION_ERROR');
      expect(ErrorCode.NOT_FOUND).toBe('NOT_FOUND');
      expect(ErrorCode.UNAUTHORIZED).toBe('UNAUTHORIZED');
      expect(ErrorCode.CONFLICT).toBe('CONFLICT');
      expect(ErrorCode.INTERNAL_ERROR).toBe('INTERNAL_ERROR');
    });
  });

  describe('HTTP Status Codes', () => {
    it('should have all required status codes', () => {
      expect(HTTP_STATUS.OK).toBe(200);
      expect(HTTP_STATUS.CREATED).toBe(201);
      expect(HTTP_STATUS.BAD_REQUEST).toBe(400);
      expect(HTTP_STATUS.UNAUTHORIZED).toBe(401);
      expect(HTTP_STATUS.NOT_FOUND).toBe(404);
      expect(HTTP_STATUS.CONFLICT).toBe(409);
      expect(HTTP_STATUS.INTERNAL_SERVER_ERROR).toBe(500);
    });
  });
});

